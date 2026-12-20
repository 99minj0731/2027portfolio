/* =========================================================
   ABOUT ME — 스크롤에 따라 가로로 흐르는 갤러리
   ========================================================= */
(function () {
  const section = document.getElementById("about");
  const track = document.getElementById("aboutTrack");
  const caption = document.getElementById("aboutCaption");
  const yearEl = document.getElementById("aboutYear");
  const textEl = document.getElementById("aboutText");
  const skipBtn = document.getElementById("aboutSkip");

  const images = (window.ABOUT_IMAGES || ABOUT_IMAGES || []).slice();
  const captions = (window.ABOUT_CAPTIONS || ABOUT_CAPTIONS || [])
    .slice()
    .sort((a, b) => a.from - b.from);
  const N = images.length;
  if (!N) return;

  /* ---------- 조절 가능한 값 ---------- */
  const SCROLL_PER_IMAGE = 0.45; // 사진 1장 넘기는 데 필요한 스크롤 (화면 높이 배수)
  // 첫 사진에서 머무는 스크롤 (화면 높이 배수) — css/style.css 맨 위 --chapter-hold 에서 조절
  const holdValue = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--chapter-hold"));
  const START_PAUSE = Number.isFinite(holdValue) ? holdValue : 1;
  const END_PAUSE = 0.3;          // 마지막 사진에서 잠시 머무는 스크롤 (화면 높이 배수)
  const EXIT_LEN = 0.7;           // ABOUT 이 사라지는 데 쓰는 스크롤 (화면 높이 배수) → 이후 SKILLS
  const GAP = 28;                 // 사진 사이 간격(px)
  const SMOOTH = 0.12;            // 0~1, 작을수록 부드럽고 느리게 따라옴
  const POLAROID_RATIO = 88 / 107; // 폴라로이드 가로/세로 비율 (정사각 사진 + 아래 넓은 여백)

  /* ---------- 슬라이드 모양 ---------- */
  const PHOTO_HEIGHT = 0.3;       // 가운데 사진 높이 (화면 폭 배수, 최대 화면 높이의 90%)
  const CENTER_MAX_W = 0.34;      // 가운데 사진 최대 폭 (화면 폭 배수)
  const SIDE_SCALE = 0.72;        // 옆 사진 크기 (가운데 사진 대비)
  const EDGE_OPACITY = 0.15;      // 0~1, 화면 끝에서의 불투명도 (작을수록 흐림)
  const FADE_FLAT = 0.1;          // 0~1, 가운데에서 투명도 없이 유지되는 구간

  /* ---------- 아이템 생성 (폴라로이드) ----------
     <figure class="about__item polaroid">
       <div class="polaroid__photo"><img><img class="polaroid__sketch"></div>
       <figcaption class="polaroid__label">photo 글</figcaption>
     </figure> */
  const items = images.map((src, i) => {
    const fig = document.createElement("figure");
    fig.className = "about__item polaroid";

    const photo = document.createElement("div");
    photo.className = "polaroid__photo";
    photo.dataset.num = String(i + 1);

    const img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    img.loading = i < 6 ? "eager" : "lazy";
    img.draggable = false;
    img.addEventListener("error", () => fig.classList.add("is-missing"));
    img.src = src;
    photo.appendChild(img);

    // 기본으로 보이는 스케치: images/about/02.jpg → images/about/sketch/02.webp
    // 사진이 가운데에 오면 사라지며 아래의 원본 사진이 보임 (css/style.css .polaroid__sketch)
    const sketch = document.createElement("img");
    sketch.className = "polaroid__sketch";
    sketch.alt = "";
    sketch.decoding = "async";
    sketch.loading = img.loading;
    sketch.draggable = false;
    sketch.addEventListener("error", () => sketch.remove()); // 스케치가 없으면 원본만 표시
    sketch.src = src.replace(/([^/]+)\.[^.]+$/, "sketch/$1.webp");
    photo.appendChild(sketch);

    // 폴라로이드 아래 흰 여백: 이 사진에 해당하는 항목의 photo (about-data.js)
    const label = document.createElement("figcaption");
    label.className = "polaroid__label";
    const c = captions[captionIndexFor(i)];
    label.textContent = (c && c.photo) || "";

    fig.appendChild(photo);
    fig.appendChild(label);
    track.appendChild(fig);
    return { el: fig, ratio: POLAROID_RATIO };
  });

  /* ---------- 크기 계산 ---------- */
  let stageW = 0, stageH = 0, largeH = 0;

  function measure() {
    const vh = window.innerHeight;
    section.style.height = `${vh + (N - 1) * vh * SCROLL_PER_IMAGE + vh * (START_PAUSE + END_PAUSE + EXIT_LEN)}px`;
    stageW = track.clientWidth;
    stageH = track.clientHeight;
    largeH = Math.max(140, Math.min(stageW * PHOTO_HEIGHT, stageH * 0.9, 560));
  }

  /* ---------- 스크롤 → 진행도 ---------- */
  function targetIndex() {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = section.offsetHeight - vh - vh * (START_PAUSE + END_PAUSE + EXIT_LEN);
    const p = Math.min(Math.max((-rect.top - vh * START_PAUSE) / total, 0), 1);
    return p * (N - 1);
  }

  let current = 0;
  let target = 0;
  let raf = 0;

  const ease = (t) => t * t * (3 - 2 * t);

  function layout(a) {
    // 각 사진의 크기와 가로 위치 (가운데 사진만 크게)
    const lefts = new Array(N);
    const widths = new Array(N);
    const heights = new Array(N);
    let x = 0;
    for (let i = 0; i < N; i++) {
      const it = items[i];
      const baseH = Math.min(largeH, (stageW * CENTER_MAX_W) / it.ratio);
      const t = ease(Math.max(0, 1 - Math.abs(i - a)));
      const h = baseH * (SIDE_SCALE + (1 - SIDE_SCALE) * t);
      lefts[i] = x;
      widths[i] = h * it.ratio;
      heights[i] = h;
      x += widths[i] + GAP;
    }
    const k = Math.min(Math.floor(a), N - 1);
    const f = a - k;
    const c0 = lefts[k] + widths[k] / 2;
    const c1 = k + 1 < N ? lefts[k + 1] + widths[k + 1] / 2 : c0;
    const cx = c0 + (c1 - c0) * f;
    const offset = stageW / 2 - cx;
    const half = stageW / 2;

    const center = Math.round(a);

    for (let i = 0; i < N; i++) {
      const el = items[i].el;
      // 가운데 사진만 스케치 → 원본 사진: css/style.css 의 .polaroid__sketch 에서 처리
      el.classList.toggle("is-center", i === center);
      const xL = lefts[i] + offset;
      const w = widths[i];
      const h = heights[i];
      if (xL > stageW + 50 || xL + w < -50) {
        el.style.visibility = "hidden";
        continue;
      }

      // 가운데에서 멀수록(화면 밖으로 갈수록) 흐리게
      const dc = Math.min(1, Math.abs(xL + w / 2 - half) / half);
      const fe = Math.max(0, (dc - FADE_FLAT) / (1 - FADE_FLAT));
      el.style.opacity = (1 - (1 - EDGE_OPACITY) * Math.pow(fe, 1.6)).toFixed(3);

      el.style.visibility = "visible";
      el.style.width = `${w}px`;
      el.style.setProperty("--pw", `${w}px`);
      el.style.height = `${h}px`;
      el.style.transform = `translate3d(${xL}px, ${(stageH - h) / 2}px, 0)`;
    }
  }

  /* ---------- 문구 교체 (페이드 인/아웃) ---------- */
  let shownCaption = -1;
  let fadeTimer = 0;

  function captionIndexFor(imgIdx) {
    const num = imgIdx + 1;
    let found = 0;
    for (let i = 0; i < captions.length; i++) {
      if (captions[i].from <= num) found = i;
    }
    return found;
  }

  function setCaption(idx, immediate) {
    if (idx === shownCaption || !captions.length) return;
    shownCaption = idx;
    const apply = () => {
      const c = captions[shownCaption];
      yearEl.textContent = c.year || "";
      yearEl.style.display = c.year ? "" : "none";
      textEl.textContent = c.text || "";
    };
    clearTimeout(fadeTimer);
    if (immediate) {
      apply();
      return;
    }
    caption.classList.add("is-out");
    fadeTimer = setTimeout(() => {
      apply();
      caption.classList.remove("is-out");
    }, 380);
  }

  /* ---------- 렌더 루프 ---------- */
  function frame() {
    raf = 0;
    current += (target - current) * SMOOTH;
    if (Math.abs(target - current) < 0.001) current = target;
    layout(current);
    setCaption(captionIndexFor(Math.round(current)));
    if (current !== target) raf = requestAnimationFrame(frame);
  }

  function requestRender() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  // 섹션이 화면에 고정되면 제목 → 사진·문구 순서로 페이드인
  // 갤러리가 끝나면 스크롤에 따라 ABOUT 전체가 제자리에서 흐려지며 퇴장 (→ SKILLS)
  const sticky = section.querySelector(".about__sticky");
  function updateReveal() {
    const rect = section.getBoundingClientRect();
    section.classList.toggle("is-in", rect.top <= 1);

    const vh = window.innerHeight;
    const left = rect.bottom - vh;                    // 고정이 풀리기까지 남은 스크롤
    let out = 1 - (left - vh * 0.1) / (vh * (EXIT_LEN - 0.1));
    out = Math.min(Math.max(out, 0), 1);
    out = out * out * (3 - 2 * out);
    sticky.style.opacity = String(1 - out);
    sticky.style.pointerEvents = out > 0.5 ? "none" : "";
  }

  function onScroll() {
    target = targetIndex();
    updateReveal();
    requestRender();
  }

  function onResize() {
    measure();
    target = targetIndex();
    current = target;
    layout(current);
  }

  /* ---------- Skip 버튼: 갤러리 끝으로 ---------- */
  skipBtn.addEventListener("click", () => {
    const end = section.offsetTop + section.offsetHeight - window.innerHeight * (1 + EXIT_LEN);
    window.scrollTo({ top: end, behavior: "smooth" });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  // 사이드바를 접고 펼 때처럼 화면 크기는 그대로인데 갤러리 폭만 바뀌는 경우
  if ("ResizeObserver" in window) new ResizeObserver(() => onResize()).observe(track);

  measure();
  updateReveal();
  target = current = targetIndex();
  layout(current);
  setCaption(captionIndexFor(Math.round(current)), true);
})();

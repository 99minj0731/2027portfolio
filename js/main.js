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
  const GAP = 10;                 // 사진 사이 간격(px)
  const SMOOTH = 0.12;            // 0~1, 작을수록 부드럽고 느리게 따라옴
  const DEFAULT_RATIO = 4 / 3;    // 사진 로딩 전 기본 가로세로비

  /* ---------- 슬라이드 모양 ---------- */
  const PHOTO_HEIGHT = 0.3;       // 가운데 사진 높이 (화면 폭 배수, 최대 화면 높이의 90%)
  const CENTER_MAX_W = 0.34;      // 가운데 사진 최대 폭 (화면 폭 배수)
  const SIDE_SCALE = 0.72;        // 옆 사진 크기 (가운데 사진 대비)
  const EDGE_OPACITY = 0.15;      // 0~1, 화면 끝에서의 불투명도 (작을수록 흐림)
  const FADE_FLAT = 0.1;          // 0~1, 가운데에서 투명도 없이 유지되는 구간

  /* ---------- 아이템 생성 ---------- */
  const items = images.map((src, i) => {
    const fig = document.createElement("figure");
    fig.className = "about__item";
    fig.dataset.num = String(i + 1);
    const img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    img.loading = i < 6 ? "eager" : "lazy";
    img.draggable = false;
    const state = { el: fig, ratio: DEFAULT_RATIO };
    img.addEventListener("load", () => {
      if (img.naturalWidth && img.naturalHeight) {
        state.ratio = img.naturalWidth / img.naturalHeight;
        requestRender();
      }
    });
    img.addEventListener("error", () => {
      fig.classList.add("is-missing");
    });
    img.src = src;
    fig.appendChild(img);
    track.appendChild(fig);
    return state;
  });

  /* ---------- 크기 계산 ---------- */
  let stageW = 0, stageH = 0, largeH = 0;

  function measure() {
    const vh = window.innerHeight;
    section.style.height = `${vh + (N - 1) * vh * SCROLL_PER_IMAGE + vh * 0.3}px`;
    stageW = track.clientWidth;
    stageH = track.clientHeight;
    largeH = Math.max(140, Math.min(stageW * PHOTO_HEIGHT, stageH * 0.9, 560));
  }

  /* ---------- 스크롤 → 진행도 ---------- */
  function targetIndex() {
    const rect = section.getBoundingClientRect();
    const total = section.offsetHeight - window.innerHeight - window.innerHeight * 0.3;
    const p = Math.min(Math.max(-rect.top / total, 0), 1);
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

    for (let i = 0; i < N; i++) {
      const el = items[i].el;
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

      // 가운데 온 사진만 컬러, 나머지는 흑백 (가운데로 올수록 서서히 컬러로)
      const color = ease(Math.max(0, 1 - Math.abs(i - a)));
      el.style.filter = `grayscale(${(1 - color).toFixed(3)})`;

      el.style.visibility = "visible";
      el.style.width = `${w}px`;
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

  function onScroll() {
    target = targetIndex();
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
    const end = section.offsetTop + section.offsetHeight - window.innerHeight + 1;
    window.scrollTo({ top: end, behavior: "smooth" });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);

  measure();
  target = current = targetIndex();
  layout(current);
  setCaption(captionIndexFor(Math.round(current)), true);
})();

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

  /* ---------- 휘어짐 효과 ---------- */
  const PHOTO_HEIGHT = 0.3;       // 가운데 사진 높이 (화면 폭 배수, 최대 화면 높이의 90%)
  const CENTER_MAX_W = 0.34;      // 가운데 사진 최대 폭 (화면 폭 배수)
  const SIDE_SCALE = 0.72;        // 옆 사진 폭 (가운데 사진 대비)
  const CYLINDER_RADIUS = 0.85;   // 옆으로 갈수록 좁아지는 정도 — 작을수록 많이 좁아짐 (화면 폭 배수)
  const TOP_LIFT = 0.13;          // 화면 끝에서 윗선이 올라가는 정도 (사진 높이 배수)
  const BOTTOM_LIFT = 0.44;       // 화면 끝에서 아랫선이 올라가는 정도 (사진 높이 배수) — 클수록 아래가 더 둥금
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

  /* 화면 가로 위치 x(px)에서 윗선/아랫선의 y(px)
     가운데(d=0)가 가장 낮고, 화면 끝(d=1)으로 갈수록 올라가는 U자 곡선 */
  function edgeY(x, topY) {
    const d = (x - stageW / 2) / (stageW / 2);
    const c = d * d;
    return [topY - largeH * TOP_LIFT * c, topY + largeH - largeH * BOTTOM_LIFT * c];
  }

  function layout(a) {
    // 1) 휘기 전, 평평한 띠 위에서의 위치/폭 계산
    const lefts = new Array(N);
    const widths = new Array(N);
    let x = 0;
    for (let i = 0; i < N; i++) {
      const it = items[i];
      const baseW = Math.min(largeH * it.ratio, stageW * CENTER_MAX_W);
      const t = ease(Math.max(0, 1 - Math.abs(i - a)));
      const w = baseW * (SIDE_SCALE + (1 - SIDE_SCALE) * t);
      lefts[i] = x;
      widths[i] = w;
      x += w + GAP;
    }
    const k = Math.min(Math.floor(a), N - 1);
    const f = a - k;
    const c0 = lefts[k] + widths[k] / 2;
    const c1 = k + 1 < N ? lefts[k + 1] + widths[k + 1] / 2 : c0;
    const cx = c0 + (c1 - c0) * f;

    // 2) 큰 원통에 감아서 화면에 투영 (화면 밖까지 이어짐)
    const R = stageW * CYLINDER_RADIUS;
    const half = stageW / 2;
    const maxAngle = (Math.PI / 2) * 0.985;
    // 띠 전체(끝의 윗선 ~ 가운데 아랫선)가 세로 가운데 오도록
    const topY = (stageH - largeH) / 2 + (largeH * TOP_LIFT) / 2;

    for (let i = 0; i < N; i++) {
      const el = items[i].el;
      const a0 = (lefts[i] - cx) / R;
      const a1 = (lefts[i] + widths[i] - cx) / R;
      if (a1 < -maxAngle || a0 > maxAngle) {
        el.style.visibility = "hidden";
        continue;
      }
      const xL = half + R * Math.sin(Math.max(a0, -maxAngle));
      const xR = half + R * Math.sin(Math.min(a1, maxAngle));
      const w = xR - xL;
      if (w < 1 || xR < 0 || xL > stageW) {
        el.style.visibility = "hidden";
        continue;
      }

      // 윗선·아랫선 곡선 샘플링 → clip-path
      const SAMPLES = 12;
      const samples = [];
      let boxTop = Infinity, boxBot = -Infinity;
      for (let s = 0; s <= SAMPLES; s++) {
        const px = xL + (w * s) / SAMPLES;
        const [yt, yb] = edgeY(px, topY);
        boxTop = Math.min(boxTop, yt);
        boxBot = Math.max(boxBot, yb);
        samples.push([px - xL, yt, yb]);
      }
      const fmt = (px, py) => `${px.toFixed(1)}px ${(py - boxTop).toFixed(1)}px`;
      const topPts = samples.map(([px, yt]) => fmt(px, yt));
      const botPts = samples.slice().reverse().map(([px, , yb]) => fmt(px, yb));
      const poly = topPts.concat(botPts).join(",");

      // 가운데에서 멀수록(화면 밖으로 갈수록) 흐리게
      const dc = Math.min(1, Math.abs((xL + xR) / 2 - half) / half);
      const fe = Math.max(0, (dc - FADE_FLAT) / (1 - FADE_FLAT));
      el.style.opacity = (1 - (1 - EDGE_OPACITY) * Math.pow(fe, 1.6)).toFixed(3);

      el.style.visibility = "visible";
      el.style.width = `${w}px`;
      el.style.height = `${boxBot - boxTop}px`;
      el.style.clipPath = `polygon(${poly})`;
      el.style.transform = `translate3d(${xL}px, ${boxTop}px, 0)`;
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

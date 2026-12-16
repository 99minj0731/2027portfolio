/* =========================================================
   히어로 연출
   ① 처음: "어떤 디자이너를 찾으시나요?" + 제목 위 파란 레고
   ② SWAP_DELAY 뒤 자동으로 문구 교체 + 레고가 펑! 하고 조각들이 흩어짐
   ③ 스크롤하면 (진행도 0~1 구간)
        UI_OUT : 문구 + 검색창 + 레고 사라짐
        (보라색 그라데이션 배경은 계속 유지)
   ========================================================= */
(function () {
  /* ---------- 조절 가능한 값 ---------- */
  const SWAP_DELAY = 2000;        // 첫 문구 → 두 번째 문구까지 시간(ms)
  const SEARCH_HINT = "스크롤을 내려주세요"; // 레고가 자리 잡은 뒤 검색창 안내 문구
  const HINT_INTERVAL = 2000;     // 검색창 문구가 번갈아 바뀌는 간격(ms)
  const HINT_FADE = 450;          // 문구 페이드아웃 시간(ms) — css 의 .search__input::placeholder transition 과 맞춤
  const CUE_OUT = [0.03, 0.2];     // 스크롤 진행도 구간: 마우스 모양 스크롤 안내 퇴장
  const UI_OUT = [0.4, 0.92];      // 스크롤 진행도 구간: 문구·검색창·레고 퇴장

  /* 레고 이미지 (images/legos 폴더) */
  const LEGO_DIR = "images/legos/";
  const MAIN_LEGO = "2.png";      // 제목 위에 있다가 펑! 하는 레고

  /* 흩어질 레고 조각들
     img     : images/legos 안의 파일 이름
     x, y    : 도착 위치 (화면 가로/세로 비율 0~1)
     rot     : 회전(deg)
     size    : 크기 배율 (1 = 기본, 클수록 큼)
     blur    : 흐림 정도(px, 0 = 선명) — 원근감용
     opacity : 진하기 (0~1, 생략하면 1) */
  const PIECES = [
    // 크고 선명 (가까운 느낌)
    { img: "1.png",  x: 0.12, y: 0.22, rot: -14, size: 1.7 },
    { img: "4.png",  x: 0.88, y: 0.2,  rot: 10,  size: 1.45 },
    // 아주 크고 흐림 (카메라 바로 앞을 지나는 느낌)
    { img: "3.png",  x: 0.04, y: 0.64, rot: 14,  size: 1.35, blur: 6 },
    { img: "9.png",  x: 0.83, y: 0.88, rot: -10, size: 2.0,  blur: 7 },
    // 작고 선명
    { img: "6.png",  x: 0.22, y: 0.82, rot: -10, size: 0.65 },
    { img: "8.png",  x: 0.7,  y: 0.09, rot: -12, size: 0.55 },
    // 작고 흐림 (멀리 있는 느낌)
    { img: "5.png",  x: 0.3,  y: 0.1,  rot: 10,  size: 0.5,  blur: 2.5, opacity: 0.7 },
    { img: "10.png", x: 0.42, y: 0.92, rot: 18,  size: 0.45, blur: 3,   opacity: 0.6 },
    { img: "7.png",  x: 0.95, y: 0.55, rot: -8,  size: 0.6,  blur: 2,   opacity: 0.75 },
  ];
  const PIECE_W = 200;            // 조각 기본 폭(px, 1440px 화면 기준)
  const LAUNCH_HEIGHT = [100, 210]; // 펑! 할 때 위로 솟구치는 높이(px, 최소~최대)
  const IMG_RATIO = 446 / 649;    // 레고 이미지 세로/가로 비율

  /* ---------- 요소 ---------- */
  const hero = document.getElementById("hero");
  if (!hero) return;
  const sticky = hero.querySelector(".hero__sticky");
  const headline = document.getElementById("heroHeadline");
  const search = document.getElementById("heroSearch");
  const layer = document.getElementById("legoLayer");
  const legoMain = document.getElementById("legoMain");
  const legoMainBrick = document.getElementById("legoMainBrick");
  const cue = document.getElementById("scrollCue");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function legoImg(file) {
    const img = document.createElement("img");
    img.src = LEGO_DIR + file;
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    return img;
  }

  legoMainBrick.appendChild(legoImg(MAIN_LEGO));

  // 흩어질 조각 이미지를 미리 불러둠 (펑! 할 때 바로 보이도록)
  PIECES.forEach((pc) => { new Image().src = LEGO_DIR + pc.img; });

  /* ---------- 펑! 흩어지기 ---------- */
  let popped = false;

  function pop() {
    if (popped) return;
    popped = true;

    headline.classList.add("is-swapped");
    legoMain.classList.add("is-pop");
    cue.classList.add("is-on");

    // 출발점: 파란 레고의 중심 (lego-layer 기준 좌표)
    const L = layer.getBoundingClientRect();
    const M = legoMainBrick.getBoundingClientRect();
    const ox = M.left + M.width / 2 - L.left;
    const oy = M.top + M.height / 2 - L.top;

    const unit = Math.max(0.55, Math.min(1.2, L.width / 1440)); // 화면 크기에 맞춰

    const flights = [];
    PIECES.forEach((pc, i) => {
      const el = document.createElement("div");
      el.className = "lego-piece";
      const w = PIECE_W * pc.size * unit;
      el.style.width = `${w}px`;
      el.style.height = `${w * IMG_RATIO}px`;
      el.style.left = `${pc.x * 100}%`;
      el.style.top = `${pc.y * 100}%`;
      el.style.setProperty("--rot", `${pc.rot}deg`);
      if (pc.blur) {
        el.style.filter = `blur(${pc.blur}px) drop-shadow(0 14px 18px rgba(40, 60, 120, 0.15))`;
      }
      if (pc.opacity != null) el.style.opacity = pc.opacity;

      const float = document.createElement("span");
      float.className = "lego-piece__float";
      float.style.setProperty("--float-dur", `${4 + (i % 4) * 0.7}s`);
      float.style.setProperty("--float-delay", `${-(i * 0.6)}s`);
      float.appendChild(legoImg(pc.img));
      el.appendChild(float);
      layer.appendChild(el);

      if (reduceMotion) return;

      // 선물상자에서 펑! → 먼저 위로 솟구쳤다가 포물선을 그리며 제자리에 내려앉음
      const tx = pc.x * L.width, ty = pc.y * L.height;
      const dx = ox - tx;                       // 출발점(파란 레고)까지의 거리
      const dy = oy - ty;
      const rnd = ((i * 37) % 10) / 10;         // 조각마다 조금씩 다른 값 (0~0.9)
      const lift = (LAUNCH_HEIGHT[0] + (LAUNCH_HEIGHT[1] - LAUNCH_HEIGHT[0]) * rnd) * unit;
      const peakY = Math.max(Math.min(oy, ty) - lift, -40); // 가장 높이 올라가는 지점 (화면 위로 너무 벗어나지 않게)
      const op = pc.opacity ?? 1;
      const spin = (rnd > 0.5 ? 1 : -1) * (200 + rnd * 220); // 날아가며 빙글
      const T = (x, y, sc, r) =>
        `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${r.toFixed(1)}deg)`;

      // 실제로 던진 물체처럼: 가로는 일정한 속도, 세로는 중력 포물선
      //   y(t) = A (t - tp)^2 + py   (출발 dy → 꼭대기 py → 도착 0)
      let py = peakY - ty;
      py = Math.min(py, Math.min(dy, 0) - 30);
      const k = Math.sqrt(1 - dy / py);
      const tp = k / (1 + k);                   // 꼭대기에 닿는 시점 (0~1)
      const A = -py / ((1 - tp) * (1 - tp));
      const FLIGHT = 0.86;                      // 전체 시간 중 날아가는 비율 (나머지는 착지 통통)
      const STEPS = 28;
      const frames = [];
      for (let s = 0; s <= STEPS; s++) {
        const t = s / STEPS;
        const x = dx * (1 - t);
        const y = A * (t - tp) * (t - tp) + py;
        const sc = 0.15 + 0.85 * (1 - Math.pow(1 - Math.min(1, t / 0.35), 3)); // 처음에 빠르게 커짐
        const r = pc.rot - spin * (1 - t);
        frames.push({
          transform: T(x, y, sc, r),
          opacity: t < 0.06 ? op * (t / 0.06) : op,
          offset: t * FLIGHT,
        });
      }
      // 착지: 살짝 눌렸다가 통 튀고 멈춤
      frames.push({ transform: T(0, -7, 1.03, pc.rot + 2), opacity: op, offset: FLIGHT + (1 - FLIGHT) * 0.5, easing: "ease-in" });
      frames.push({ transform: T(0, 0, 1, pc.rot), opacity: op, offset: 1 });
      frames[STEPS].easing = "ease-out";

      const anim = el.animate(frames, {
        duration: 1300 + rnd * 500,
        delay: 60 + rnd * 260,
        easing: "linear",
        fill: "backwards",
      });
      flights.push(anim.finished.catch(() => {}));
    });

    // 레고가 모두 자리 잡은 뒤 검색창 안내 문구 교체
    Promise.all(flights).then(swapPlaceholder);
  }

  /* ---------- 검색창 안내 문구 교체 ----------
     레고가 자리 잡은 뒤부터 SEARCH_HINT ↔ 원래 문구를 HINT_INTERVAL 마다 번갈아 표시 */
  function swapPlaceholder() {
    const input = search.querySelector(".search__input");
    if (!input) return;
    const texts = [SEARCH_HINT, input.placeholder]; // [스크롤 안내, 원래 문구]
    let idx = 0;

    function show(next) {
      input.classList.add("is-ph-hidden");          // 지금 문구 페이드아웃
      setTimeout(() => {
        input.placeholder = next;
        input.classList.remove("is-ph-hidden");     // 다음 문구 페이드인
      }, reduceMotion ? 0 : HINT_FADE);
    }

    show(texts[idx]);
    setInterval(() => {
      idx = (idx + 1) % texts.length;
      show(texts[idx]);
    }, HINT_INTERVAL);
  }

  const timer = setTimeout(pop, reduceMotion ? 0 : SWAP_DELAY);

  /* ---------- 스크롤 ---------- */
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const seg = (p, [a, b]) => smooth(clamp01((p - a) / (b - a)));

  function fade(el, visible, dy, scale = 1) {
    el.style.opacity = visible.toFixed(3);
    el.style.transform = `translate3d(0, ${(dy * (1 - visible)).toFixed(1)}px, 0) scale(${scale})`;
    el.style.filter = visible < 1 ? `blur(${(8 * (1 - visible)).toFixed(2)}px)` : "none";
    el.style.pointerEvents = visible < 0.2 ? "none" : "";
  }

  // 스크롤 안내를 누르면 다음 화면(ABOUT)으로
  cue.addEventListener("click", () => {
    const about = document.getElementById("about");
    window.scrollTo({ top: about.offsetTop + 2, behavior: reduceMotion ? "auto" : "smooth" });
  });

  let raf = 0;
  function update() {
    raf = 0;
    const total = hero.offsetHeight - window.innerHeight;
    const p = clamp01(-hero.getBoundingClientRect().top / total);

    // 2초가 되기 전에 스크롤을 내리면 바로 펑!
    if (!popped && p > 0.03) {
      clearTimeout(timer);
      pop();
    }

    const uiOut = seg(p, UI_OUT);
    const cueOut = seg(p, CUE_OUT);
    cue.style.opacity = (1 - cueOut).toFixed(3);
    cue.style.visibility = cueOut === 1 ? "hidden" : "";

    fade(headline, 1 - uiOut, -30);
    fade(search, 1 - uiOut, -40, 1 - 0.06 * uiOut);

    // 레고 조각들은 바깥으로 퍼지듯 커지며 사라짐
    layer.style.opacity = (1 - uiOut).toFixed(3);
    layer.style.transform = `scale(${(1 + 0.2 * uiOut).toFixed(3)})`;

  }

  function request() {
    if (!raf) raf = requestAnimationFrame(update);
  }

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
})();

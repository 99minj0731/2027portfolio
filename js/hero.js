/* =========================================================
   히어로 스크롤 연출
   진행도 p (0 → 1) 구간별로:
     ① TITLE_OUT : "안녕하세요…" 사라짐
     ② SUB_IN    : "다양한 조각을…" 나타남
     ③ UI_OUT    : 문구 + 검색창 사라짐
     ④ BG_OUT    : 그라데이션 배경 사라짐 → 흰 화면 → ABOUT ME
   숫자는 0~1 사이 스크롤 진행도. 구간을 바꾸면 타이밍이 바뀝니다.
   ========================================================= */
(function () {
  const TITLE_OUT = [0.08, 0.28];
  const SUB_IN    = [0.22, 0.42];
  const UI_OUT    = [0.55, 0.78];
  const BG_OUT    = [0.62, 0.95];

  const hero = document.getElementById("hero");
  const bg = document.getElementById("heroBg");
  const title = document.getElementById("heroTitle");
  const sub = document.getElementById("heroSub");
  const search = document.getElementById("heroSearch");
  if (!hero) return;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  // 구간 [a, b] 안에서 0 → 1
  const seg = (p, [a, b]) => smooth(clamp01((p - a) / (b - a)));

  function fade(el, visible, dy, scale = 1) {
    // visible: 0(안보임)~1(보임), dy: 사라질 때 이동 거리(px)
    el.style.opacity = visible.toFixed(3);
    el.style.transform = `translate3d(0, ${(dy * (1 - visible)).toFixed(1)}px, 0) scale(${scale})`;
    el.style.filter = visible < 1 ? `blur(${(8 * (1 - visible)).toFixed(2)}px)` : "none";
    el.style.pointerEvents = visible < 0.2 ? "none" : "";
  }

  let raf = 0;
  function update() {
    raf = 0;
    const total = hero.offsetHeight - window.innerHeight;
    const p = clamp01(-hero.getBoundingClientRect().top / total);

    const titleOut = seg(p, TITLE_OUT);
    const subIn = seg(p, SUB_IN);
    const uiOut = seg(p, UI_OUT);
    const bgOut = seg(p, BG_OUT);

    fade(title, 1 - titleOut, -30);                 // 위로 올라가며 사라짐
    fade(sub, subIn * (1 - uiOut), subIn < 1 ? 30 : -30); // 아래에서 올라오고, 나갈 땐 위로
    fade(search, 1 - uiOut, -40, 1 - 0.06 * uiOut); // 살짝 작아지며 위로

    bg.style.opacity = (1 - bgOut).toFixed(3);
    bg.style.transform = `scale(${(1 + 0.25 * bgOut).toFixed(3)})`;
  }

  function request() {
    if (!raf) raf = requestAnimationFrame(update);
  }

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
})();

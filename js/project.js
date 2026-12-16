/* 프로젝트 상세 페이지 공통: 오른쪽 아래 "맨 위로" 버튼 */
(() => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pj-top";
  button.setAttribute("aria-label", "맨 위로");
  button.innerHTML =
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  button.addEventListener("click", () => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  document.body.append(button);
})();

/* =========================================================
   연락처 — js/contact-data.js 의 내용으로
   1) 사이드바 맨 아래 아이콘 (이메일 · GitHub)
   2) 맨 끝 연락처 섹션 카드 (이메일 · 전화 · GitHub)
   를 만들어요.
   ========================================================= */
(function () {
  const C = typeof CONTACT !== "undefined" ? CONTACT : {};
  const showPhone = typeof SHOW_PHONE === "undefined" ? true : SHOW_PHONE;

  const svg = (d, fill) =>
    `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d}" ${
      fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"'
    }/></svg>`;
  const ICON = {
    email: svg("M4 6h16v12H4zM4 7l8 6 8-6"),
    phone: svg("M6.6 3.5h3l1.4 4.2-2 1.3a12 12 0 0 0 6 6l1.3-2 4.2 1.4v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"),
    github: svg(
      "M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.6.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z",
      true
    ),
  };

  const ENTRIES = [
    { key: "email", label: "Email", href: (v) => `mailto:${v}`, copy: true },
    { key: "phone", label: "Phone", href: (v) => `tel:${v.replace(/[^0-9+]/g, "")}`, copy: true, hide: !showPhone },
    { key: "github", label: "GitHub", href: (v) => v, external: true, show: (v) => v.replace(/^https?:\/\/(www\.)?/, "") },
  ].filter((e) => !e.hide);

  /* ---------- 1) 사이드바 아이콘 (이메일 · GitHub, 값이 있을 때만) ---------- */
  const sbLinks = document.getElementById("sbLinks");
  if (sbLinks) {
    ENTRIES.filter((e) => e.key !== "phone").forEach((e) => {
      const v = (C[e.key] || "").trim();
      if (!v) return;
      const a = document.createElement("a");
      a.className = "sb__icon-btn";
      a.href = e.href(v);
      a.setAttribute("aria-label", e.label);
      a.title = e.label;
      if (e.external) { a.target = "_blank"; a.rel = "noopener"; }
      a.innerHTML = ICON[e.key];
      sbLinks.appendChild(a);
    });
  }

  /* ---------- 2) 연락처 섹션 카드 ---------- */
  const list = document.getElementById("contactList");
  const section = document.getElementById("contact");
  if (!list || !section) return;

  ENTRIES.forEach((e, i) => {
    const v = (C[e.key] || "").trim();
    const card = document.createElement(v ? "a" : "div");
    card.className = "contact__card" + (v ? "" : " is-empty");
    card.style.setProperty("--d", `${0.15 + i * 0.1}s`);
    if (v) {
      card.href = e.href(v);
      if (e.external) { card.target = "_blank"; card.rel = "noopener"; }
    }
    card.innerHTML = `<span class="contact__icon">${ICON[e.key]}</span>
      <span class="contact__text"><span class="contact__label"></span><span class="contact__value"></span></span>`;
    card.querySelector(".contact__label").textContent = e.label;
    card.querySelector(".contact__value").textContent = v ? (e.show ? e.show(v) : v) : "준비 중";

    // 이메일 · 전화는 복사 버튼 (PC 에서는 전화 링크가 안 열리니까)
    if (v && e.copy) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "contact__copy";
      btn.textContent = "복사";
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        try {
          await navigator.clipboard.writeText(v);
          btn.textContent = "복사됨";
        } catch (_) {
          btn.textContent = "복사 실패";
        }
        setTimeout(() => (btn.textContent = "복사"), 1500);
      });
      card.appendChild(btn);
    }
    list.appendChild(card);
  });

  // 화면에 들어오면 제목 → 카드 순서로 나타남
  const io = new IntersectionObserver(
    (ents) => ents.forEach((en) => { if (en.isIntersecting) { section.classList.add("is-in"); io.disconnect(); } }),
    { threshold: 0.3 }
  );
  io.observe(section);
})();

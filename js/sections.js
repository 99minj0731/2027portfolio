/* =========================================================
   자격증 · 프로젝트 섹션 + 제자리 페이드 전환
   - .pin-section : 화면에 고정되면(.is-in) 제목 → 내용 페이드인
                    data-exit 가 있으면 끝부분에서 제자리에서 흐려지며 퇴장
   ========================================================= */
(function () {
  const EXIT_LEN = 0.7; // 퇴장에 쓰는 스크롤 (화면 높이 배수) — main.js 와 같은 값

  /* ---------- 자격증 · 수상 · 어학 (묶음별 열) ---------- */
  const certList = document.getElementById("certList");
  if (certList && typeof CERTS !== "undefined") {
    let n = 0;
    CERTS.forEach((g) => {
      if (!g.items || !g.items.length) return;
      const col = document.createElement("div");
      col.className = "certs__group";
      const h = document.createElement("p");
      h.className = "certs__group-name";
      h.textContent = g.group;
      col.appendChild(h);
      const ul = document.createElement("ul");
      ul.className = "certs__items";
      g.items.forEach((c) => {
        const li = document.createElement("li");
        li.className = "cert";
        li.style.setProperty("--d", `${0.45 + n++ * 0.07}s`);
        li.innerHTML =
          '<span class="cert__year"></span><strong class="cert__name"></strong><span class="cert__info"></span>';
        li.querySelector(".cert__year").textContent = c.year || "";
        li.querySelector(".cert__name").textContent = c.name || "";
        li.querySelector(".cert__info").textContent = c.info || c.org || "";
        ul.appendChild(li);
      });
      col.appendChild(ul);
      certList.appendChild(col);
    });
  }

  /* ---------- 프로젝트 카드 (사이드바와 같은 묶음별) ---------- */
  const grid = document.getElementById("projectGrid");
  if (grid && typeof PROJECTS !== "undefined") {
    const GROUPS =
      typeof PROJECT_GROUPS !== "undefined"
        ? PROJECT_GROUPS
        : [{ key: "", name: "" }];
    GROUPS.forEach((g) => {
      const projects = PROJECTS.filter((p) => (p.group || "") === g.key);
      if (!projects.length) return;

      const block = document.createElement("div");
      block.className = "projects__group";
      if (g.key) block.id = `g-${g.key}`; // 사이드바 카테고리 버튼이 이동할 위치
      if (g.name) {
        const h = document.createElement("h3");
        h.className = "projects__group-name";
        h.textContent = g.name;
        block.appendChild(h);
      }
      const cards = document.createElement("div");
      cards.className = "projects__cards";

      projects.forEach((p) => {
        const a = document.createElement("a");
        a.className = "pcard";
        a.id = `p-${p.id}`;
        a.href = p.url || `#p-${p.id}`;
        a.innerHTML =
          '<span class="pcard__thumb"></span>' +
          '<span class="pcard__body"><span class="pcard__tags"></span><strong class="pcard__title"></strong></span>';
        const thumb = a.querySelector(".pcard__thumb");
        if (p.thumb) {
          const img = document.createElement("img");
          img.src = p.thumb;
          img.alt = "";
          img.loading = "lazy";
          // 파일이 아직 없으면 자리표시로
          img.addEventListener("error", () => {
            thumb.textContent = "프로젝트 준비 중";
          });
          thumb.appendChild(img);
        } else {
          thumb.textContent = "이미지 준비 중";
        }
        a.querySelector(".pcard__title").textContent =
          (p.award ? "🏆 " : "") + p.title;
        const tags = a.querySelector(".pcard__tags");
        (p.tags || []).forEach((t) => {
          const s = document.createElement("span");
          s.className = "pcard__tag";
          s.textContent =
            (typeof PROJECT_TAGS !== "undefined" && PROJECT_TAGS[t]) || t;
          tags.appendChild(s);
        });
        cards.appendChild(a);
      });

      block.appendChild(cards);
      grid.appendChild(block);
    });
  }

  /* ---------- 고정 → 페이드인 / 끝에서 제자리 퇴장 ---------- */
  const sections = [...document.querySelectorAll(".pin-section")];
  function update() {
    const vh = window.innerHeight;
    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      sec.classList.toggle("is-in", rect.top <= 1);
      if (!sec.hasAttribute("data-exit")) return;
      const sticky = sec.firstElementChild;
      const left = rect.bottom - vh;
      let out = 1 - (left - vh * 0.1) / (vh * (EXIT_LEN - 0.1));
      out = Math.min(Math.max(out, 0), 1);
      out = out * out * (3 - 2 * out);
      sticky.style.opacity = String(1 - out);
      sticky.style.pointerEvents = out > 0.5 ? "none" : "";
    });
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

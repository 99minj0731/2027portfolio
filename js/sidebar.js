/* =========================================================
   사이드바 (제미나이 스타일)
   - 첫 화면(히어로)에서는 접힘 → ABOUT 부터 펼쳐짐
   - 상단 버튼으로 언제든 접기/펴기 (ABOUT 이후 상태는 기억)
   - 스크롤 위치에 맞춰 지금 보고 있는 메뉴 강조
   - 프로젝트 목록은 js/projects-data.js 에서 생성 → 묶음별로 접기/펴기, 검색
   ========================================================= */
(function () {
  const body = document.body;
  const sidebar = document.getElementById("sidebar");
  if (!sidebar) return;

  const KEY = "sb-collapsed";
  const NARROW = 1100; // 이 폭 이하에서는 기본으로 접힘
  const MOBILE = 760;  // 이 폭 이하에서는 숨김 + ☰ 버튼

  const about = document.getElementById("about");
  const toggleBtn = document.getElementById("sbToggle");
  const fab = document.getElementById("sbFab");
  const list = document.getElementById("sbProjects");
  const searchBtn = document.getElementById("sbSearchBtn");
  const searchBox = document.getElementById("sbSearch");
  const searchInput = searchBox.querySelector("input");

  /* ---------- 프로젝트 목록 (묶음별) ---------- */
  const DATA = typeof PROJECTS !== "undefined" ? PROJECTS : [];
  const GROUPS = typeof PROJECT_GROUPS !== "undefined" ? PROJECT_GROUPS : [{ key: "", name: "" }];
  const CHEVRON =
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // 프로젝트 섹션은 첫 화면이 잠시 고정되므로, 고정이 풀린 뒤를 기준으로 이동할 위치를 계산
  const projectsSec = document.getElementById("projects");
  function projectScrollTop(el, gap) {
    const inner = projectsSec.firstElementChild;
    const hold = parseFloat(getComputedStyle(projectsSec, "::after").height) || 0;
    const inside = el.getBoundingClientRect().top - inner.getBoundingClientRect().top;
    return projectsSec.offsetTop + hold + inside - gap;
  }

  const items = [];
  const groups = [];
  const catBox = document.getElementById("sbCats");
  const cats = []; // 카테고리 바로가기 버튼 (스크롤 위치에 따라 강조)
  GROUPS.forEach((g) => {
    const projects = DATA.filter((p) => (p.group || "") === g.key);
    if (!projects.length) return;

    // 위쪽: 카테고리 바로가기 — 누르면 그 묶음이 화면 맨 위로
    if (catBox && g.key) {
      const c = document.createElement("a");
      c.className = "sb__cat";
      c.href = `#g-${g.key}`;
      c.textContent = g.name;
      c.addEventListener("click", (e) => {
        e.preventDefault();
        const t = document.getElementById(`g-${g.key}`);
        if (!t) return;
        window.scrollTo({ top: projectScrollTop(t, 40), behavior: "smooth" });
        closeMobile();
      });
      catBox.appendChild(c);
      cats.push({ el: c, key: g.key });
    }

    // 아래쪽: 프로젝트 · 모두 — 누르면 접기/펴기 (처음엔 접힌 상태)
    const wrap = document.createElement("div");
    wrap.className = "sb__group";

    const head = document.createElement("button");
    head.type = "button";
    head.className = "sb__group-head";
    head.setAttribute("aria-expanded", "false");
    head.innerHTML = `${CHEVRON}<span class="sb__group-name"></span><span class="sb__group-count"></span>`;
    head.querySelector(".sb__group-name").textContent = g.name;
    head.querySelector(".sb__group-count").textContent = projects.length;
    head.addEventListener("click", () => setOpen(wrap, !wrap.classList.contains("is-open")));

    const box = document.createElement("div");
    box.className = "sb__group-items";

    projects.forEach((p) => {
      const a = document.createElement("a");
      a.className = "sb__project";
      a.href = p.url || `#p-${p.id}`;
      a.textContent = (p.award ? "🏆 " : "") + p.title;
      a.title = p.title;
      a.dataset.id = p.id;
      if (!p.url) {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          const card = document.getElementById(`p-${p.id}`);
          if (!card) return;
          window.scrollTo({ top: projectScrollTop(card, 120), behavior: "smooth" });
          card.classList.remove("is-flash");
          void card.offsetWidth;
          card.classList.add("is-flash");
          closeMobile();
        });
      }
      box.appendChild(a);
      items.push({ el: a, p, wrap });
    });

    wrap.appendChild(head);
    wrap.appendChild(box);
    list.appendChild(wrap);
    groups.push(wrap);
  });

  function setOpen(wrap, open) {
    wrap.classList.toggle("is-open", open);
    wrap.querySelector(".sb__group-head").setAttribute("aria-expanded", String(open));
  }

  // 검색: 이름에 검색어가 들어간 프로젝트만, 해당 묶음은 자동으로 펼침
  function applyFilter() {
    const q = searchInput.value.trim().toLowerCase();
    items.forEach(({ el, p }) => { el.hidden = !!q && !p.title.toLowerCase().includes(q); });
    groups.forEach((w) => {
      const any = [...w.querySelectorAll(".sb__project")].some((el) => !el.hidden);
      w.hidden = !any;
      if (q && any) setOpen(w, true);
    });
  }

  searchBtn.addEventListener("click", () => {
    if (body.classList.contains("sb-collapsed")) setCollapsed(false, true);
    searchBox.hidden = !searchBox.hidden;
    if (!searchBox.hidden) searchInput.focus();
    else { searchInput.value = ""; applyFilter(); }
  });
  searchInput.addEventListener("input", applyFilter);

  /* ---------- 접기 / 펴기 ---------- */
  function isMobile() { return window.innerWidth <= MOBILE; }

  function setCollapsed(v, remember) {
    body.classList.toggle("sb-collapsed", v);
    toggleBtn.setAttribute("aria-label", v ? "사이드바 펼치기" : "사이드바 접기");
    if (remember) localStorage.setItem(KEY, v ? "1" : "0");
  }
  function preferred() {
    const saved = localStorage.getItem(KEY);
    if (saved !== null) return saved === "1";
    return window.innerWidth <= NARROW;
  }

  toggleBtn.addEventListener("click", () => {
    if (isMobile()) { closeMobile(); return; }
    setCollapsed(!body.classList.contains("sb-collapsed"), zone === "content");
  });

  // 모바일: ☰ 버튼으로 열고 닫기
  fab.addEventListener("click", () => body.classList.toggle("sb-open"));
  function closeMobile() { body.classList.remove("sb-open"); }

  /* ---------- 메뉴 이동 ---------- */
  sidebar.querySelectorAll("[data-go]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const t = document.getElementById(a.dataset.go);
      if (!t) return;
      const top = a.dataset.go === "hero" ? 0 : t.offsetTop + 2;
      window.scrollTo({ top, behavior: "smooth" });
      closeMobile();
    });
  });

  /* ---------- 스크롤: 구간에 따라 접기/펴기 + 현재 메뉴 강조 ---------- */
  const spy = ["hero", "about", "skills", "certs", "projects", "contact"]
    .map((id) => ({ id, el: document.getElementById(id), link: sidebar.querySelector(`[data-go="${id}"]`) }))
    .filter((s) => s.el);

  let zone = "";
  function onScroll() {
    const inContent = about && about.getBoundingClientRect().top <= 1;
    const z = inContent ? "content" : "hero";
    if (z !== zone) {
      zone = z;
      body.classList.toggle("in-content", inContent);
      // 첫 화면에서는 접힘, ABOUT 부터는 펼침(또는 사용자가 마지막으로 고른 상태)
      setCollapsed(inContent ? preferred() : true, false);
    }
    let cur = spy[0];
    spy.forEach((s) => { if (s.el.getBoundingClientRect().top <= 2) cur = s; });
    spy.forEach((s) => s.link && s.link.classList.toggle("is-active", s === cur));

    // 프로젝트 구간에서는 지금 보고 있는 카테고리도 강조
    let curCat = null;
    if (cur.id === "projects") {
      cats.forEach((c) => {
        const t = document.getElementById(`g-${c.key}`);
        if (t && t.getBoundingClientRect().top <= window.innerHeight * 0.35) curCat = c;
      });
    }
    cats.forEach((c) => c.el.classList.toggle("is-active", c === curCat));
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { if (!isMobile()) closeMobile(); });
  onScroll();
  // 상세 페이지에서 "프로젝트 목록"으로 돌아오면 (index.html#project-아이디) 그 카드 위치로
  const back = location.hash.match(/^#project-(.+)$/);
  const backCard = back && document.getElementById(`p-${back[1]}`);
  if (backCard) {
    history.replaceState(null, "", location.pathname + location.search);
    window.addEventListener("load", () => {
      window.scrollTo(0, projectScrollTop(backCard, 120));
      onScroll(); // 사이드바가 펼쳐지며 카드 배치가 바뀌므로 한 번 더 맞춤
      const settle = () => window.scrollTo(0, projectScrollTop(backCard, 120));
      settle();
      setTimeout(settle, 400);
    });
  }
  // 첫 로드 때는 접힘 애니메이션 없이 바로 적용
  requestAnimationFrame(() => body.classList.add("sb-ready"));
})();

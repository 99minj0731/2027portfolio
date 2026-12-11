/* =========================================================
   SKILLS
   - ABOUT 이 사라진 자리에서 제목 → 스킬 아이콘(묶음별 순서대로) 페이드인
   - 아이콘은 제자리에서 하나씩 페이드인
   ========================================================= */
(function () {
  const section = document.getElementById("skills");
  const list = document.getElementById("skillsList");
  if (!section || !list || typeof SKILL_GROUPS === "undefined") return;

  const DIR = "images/skills/";
  const STAGGER = 35; // 아이콘 하나씩 나타나는 간격(ms)

  let n = 0;
  SKILL_GROUPS.forEach((g) => {
    const row = document.createElement("div");
    row.className = "skills__group";

    const label = document.createElement("p");
    label.className = "skills__group-name";
    label.textContent = g.group;
    row.appendChild(label);

    const ul = document.createElement("ul");
    ul.className = "skills__items";
    g.items.forEach((it) => {
      const li = document.createElement("li");
      li.className = "skill";
      li.style.setProperty("--d", `${0.45 + (n++ * STAGGER) / 1000}s`);
      li.innerHTML =
        `<span class="skill__icon"><img src="${DIR}${it.img}" alt="" loading="lazy" draggable="false"></span>` +
        `<span class="skill__name"></span>`;
      li.querySelector(".skill__name").textContent = it.name;
      ul.appendChild(li);
    });
    row.appendChild(ul);
    list.appendChild(row);
  });

  // 화면에 고정되면(.is-in) 나타남, 위로 되돌아가면 다시 숨김
  function update() {
    section.classList.toggle("is-in", section.getBoundingClientRect().top <= 1);
  }
  window.addEventListener("scroll", update, { passive: true });
  update();
})();

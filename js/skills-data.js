/* =========================================================
   SKILLS 설정 파일
   ---------------------------------------------------------
   ✏️ 이 파일만 수정하면 스킬 목록을 바꿀 수 있어요.
   - 아이콘 이미지는 images/skills/ 폴더에 넣어주세요.
   - group : 묶음 이름 (화면에 작은 제목으로 표시)
   - items : { name: 화면에 보이는 이름, img: 파일 이름 }
   - 순서대로 왼쪽 → 오른쪽, 위 → 아래로 배치됩니다.
   ========================================================= */
const SKILL_GROUPS = [
  {
    group: "Design",
    items: [
      { name: "Photoshop", img: "ps.png" },
      { name: "Illustrator", img: "ai.png" },
      { name: "Figma", img: "figma.png" },
      { name: "Rhino", img: "rhino.png" },
      { name: "ZBrush", img: "zbrush.png" },
      { name: "AutoCAD", img: "autocad.png" },
    ],
  },
  {
    group: "Video",
    items: [
      { name: "After Effects", img: "ae.png" },
      { name: "Premiere Pro", img: "pr.png" },
      { name: "CapCut", img: "capcut.png" },
      { name: "VLLO", img: "vllo.png" },
    ],
  },
  {
    group: "Develop",
    items: [
      { name: "HTML", img: "html.png" },
      { name: "CSS", img: "css.png" },
      { name: "JavaScript", img: "js.png" },
      { name: "TypeScript", img: "ts.png" },
      { name: "React", img: "react.png" },
      { name: "Vue", img: "vue.png" },
      { name: "Tailwind", img: "tailwind.png" },
      { name: "Flutter", img: "flutter.png" },
      { name: "Android Studio", img: "android.png" },
    ],
  },
  {
    group: "Collaboration & AI",
    items: [
      { name: "Jira", img: "jira.png" },
      { name: "Notion", img: "notion.png" },
      { name: "GitHub", img: "git.png" },

      { name: "ChatGPT", img: "gpt.png" },
      { name: "Claude", img: "claude.png" },
      { name: "Flow", img: "flow.png" },
    ],
  },
];

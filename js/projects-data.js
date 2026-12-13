/* =========================================================
   PROJECTS 설정 파일
   ---------------------------------------------------------
   ✏️ 이 파일만 수정하면 사이드바 목록 + 프로젝트 카드가 함께 바뀝니다.

   1) PROJECT_GROUPS : 큰 묶음 (사이드바·카드 목록에 이 순서대로 나옴)
      - 묶음을 추가/삭제/이름 변경하려면 여기만 고치면 됩니다.
      - 프로젝트가 하나도 없는 묶음은 화면에 나오지 않습니다.

   2) PROJECTS : 프로젝트 하나 = 한 줄
      - id     : 영문 이름 (주소에 쓰임, 띄어쓰기 없이, 서로 겹치면 안 됨)
      - group  : 들어갈 묶음 (PROJECT_GROUPS 의 key)
      - title  : 사이드바·카드에 보이는 이름 (제미나이 채팅 제목처럼)
      - tags   : 카드에 작게 붙는 분야 태그 (PROJECT_TAGS 의 key, 여러 개 가능)
      - thumb  : 카드 대표 이미지 경로 (없으면 "" → 자리표시)
      - url    : 상세 페이지 주소 (아직 없으면 "" → 카드 위치로 이동)
      - award  : 수상 표시가 필요하면 true
   ========================================================= */
const PROJECT_GROUPS = [
  { key: "brand", name: "브랜드 디자인" },
  { key: "package", name: "패키지 디자인" },
  { key: "ai", name: "AI 크리에이티브" },
  { key: "web", name: "웹 기획 · 개발" },
  { key: "uxui", name: "UX/UI · 앱" },
  { key: "marketing", name: "마케팅" },
];

const PROJECT_TAGS = {
  brand: "Brand",
  package: "Package",
  ai: "AI",
  web: "Web",
  uxui: "UX·UI",
  marketing: "Marketing",
};

const PROJECTS = [
  /* ----- 브랜드 디자인 ----- */
  { id: "young-launch", group: "brand", title: "신메뉴 영프파 런칭", tags: ["brand"], thumb: "", url: "" },
  { id: "brand-etc", group: "brand", title: "메뉴판 · 배너 · 전단지 모음", tags: ["brand"], thumb: "", url: "" },

  /* ----- 패키지 디자인 ----- */
  { id: "poke-bowl", group: "package", title: "포케 용기 디자인", tags: ["package"], thumb: "", url: "" },
  { id: "lunchbox", group: "package", title: "도시락 용기 디자인", tags: ["package"], thumb: "", url: "" },
  { id: "cup-holder", group: "package", title: "컵홀더 디자인", tags: ["package"], thumb: "", url: "" },
  { id: "frozen-veg", group: "package", title: "냉동야채믹스 패키지 디자인", tags: ["package"], thumb: "", url: "" },

  /* ----- AI 크리에이티브 ----- */
  { id: "ai-menu-photo", group: "ai", title: "촬영 없이 AI로 메뉴 사진 제작", tags: ["ai"], thumb: "", url: "" },
  { id: "matcha-cassava", group: "ai", title: "말차라떼 · 카사바칩 메뉴 비주얼", tags: ["ai", "brand"], thumb: "", url: "" },
  { id: "key-image", group: "ai", title: "배달앱 대문 키 이미지 5종 리뉴얼", tags: ["ai", "marketing"], thumb: "", url: "" },

  /* ----- 웹 기획 · 개발 ----- */
  { id: "qr-event", group: "web", title: "오픈 매장 QR 이벤트", tags: ["web", "brand"], thumb: "", url: "" },
  { id: "poke-game", group: "web", title: "포케 게임 제작", tags: ["web"], thumb: "", url: "" },

  /* ----- UX/UI · 앱 ----- */
  { id: "remipa", group: "uxui", title: "레미파 앱 기획부터 출시까지", tags: ["uxui"], thumb: "", url: "" },
  { id: "peaktime", group: "uxui", title: "피크타임 UX/UI 및 프론트엔드 개발", tags: ["uxui"], thumb: "", url: "", award: true },
  { id: "app-redesign", group: "uxui", title: "기존 앱 UX/UI 리디자인", tags: ["uxui"], thumb: "", url: "" },

  /* ----- 마케팅 ----- */
  { id: "ads", group: "marketing", title: "Meta · 네이버 · 당근 광고 운영", tags: ["marketing"], thumb: "", url: "" },
];

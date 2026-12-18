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
      - thumb  : 카드 대표 이미지 경로 → images/projects/{id}/thumb.jpg
                 (파일이 아직 없으면 "이미지 준비 중" 자리표시가 보임)
      - url    : 상세 페이지 주소 (아직 없으면 "" → 카드 위치로 이동)
      - award  : 수상 표시가 필요하면 true
   ========================================================= */
const PROJECT_GROUPS = [
  { key: "main", name: "대표 프로젝트" },
  { key: "brand", name: "브랜드 디자인" },
  { key: "uxui", name: "UX/UI · 프론트개발" },
  { key: "web", name: "웹 기획 · 개발" },
  { key: "package", name: "패키지 디자인" },
  { key: "ai", name: "AI 크리에이티브" },
  { key: "marketing", name: "마케팅" },
];

const PROJECT_TAGS = {
  main: "Main",
  brand: "Brand",
  package: "Package",
  ai: "AI",
  web: "Web",
  uxui: "UX·UI",
  marketing: "Marketing",
};

const PROJECTS = [
  /* ----- 브랜드 디자인 ----- */

  {
    id: "young-launch",
    group: "main",
    title: "신메뉴 영프파 런칭",
    tags: ["AI", "Poster design", "Photography", "Copywriting"],
    thumb: "images/projects/young-launch/thumb.jpg",
    url: "projects/young-launch.html",
  },
  /* ----- 브랜드 디자인 ----- */

  {
    id: "matcha-cassava",
    group: "brand",
    title: "말차라떼 · 카사바칩 메뉴 비주얼",
    tags: ["ai", "Poster design", "Copywriting"],
    thumb: "images/projects/matcha-cassava/thumb.jpg",
    url: "projects/matcha-cassava.html",
  },
  {
    id: "key-image",
    group: "brand",
    title: "네이버 대문 키 이미지 4종 리뉴얼",
    tags: ["ai", "branding"],
    thumb: "images/projects/key-image/thumb.jpg",
    url: "projects/key-image.html",
  },
  {
    id: "qr-event",
    group: "brand",
    title: "지역별 오픈 현수막 · QR 이벤트 페이지",
    tags: ["web", "brand"],
    thumb: "images/projects/qr-event/thumb.jpg",
    url: "projects/qr-event.html",
  },
  {
    id: "brand-etc",
    group: "brand",
    title: "영칼로리포케 시즌 프로모션",
    tags: ["AI", "brand"],
    thumb: "images/projects/brand-etc/thumb.jpg",
    url: "projects/brand-etc.html",
  },

  /* ----- 패키지 디자인 ----- */
  {
    id: "frozen-veg",
    group: "package",
    title: "냉동야채믹스 패키지 디자인",
    tags: ["package"],
    thumb: "images/projects/frozen-veg/thumb.jpg",
    url: "projects/frozen-veg.html",
  },
  {
    id: "poke-bowl",
    group: "package",
    title: "포케 용기 디자인",
    tags: ["package"],
    thumb: "images/projects/poke-bowl/thumb.jpg",
    url: "",
  },
  {
    id: "lunchbox",
    group: "package",
    title: "도시락 용기 디자인",
    tags: ["package"],
    thumb: "images/projects/lunchbox/thumb.jpg",
    url: "",
  },
  // {
  //   id: "cup-holder",
  //   group: "package",
  //   title: "컵홀더 디자인",
  //   tags: ["package"],
  //   thumb: "images/projects/cup-holder/thumb.jpg",
  //   url: "",
  // },

  /* ----- 웹 기획 · 개발 ----- */
  {
    id: "poke-game",
    group: "main",
    title: "나만의 포케 만들기",
    tags: ["web"],
    thumb: "images/projects/poke-game/thumb.jpg",
    url: "projects/poke-game.html",
  },

  /* ----- UX/UI · 앱 ----- */
  {
    id: "remipa",
    group: "uxui",
    title: "레미파 앱 기획부터 출시까지",
    tags: ["uxui"],
    thumb: "images/projects/remipa/thumb.jpg",
    url: "projects/remipa.html",
  },
  {
    id: "peaktime",
    group: "uxui",
    title: "피크타임",
    tags: ["uxui"],
    thumb: "images/projects/peaktime/thumb.jpg",
    url: "projects/peaktime.html",
    award: true,
  },
  {
    id: "lumina",
    group: "uxui",
    title: "Lumina",
    tags: ["uxui"],
    thumb: "images/projects/lumina/thumb.jpg",
    url: "projects/lumina.html",
  },
  {
    id: "app-redesign",
    group: "main",
    title: "기존 앱 UX/UI 리디자인",
    tags: ["uxui"],
    thumb: "images/projects/app-redesign/thumb.jpg",
    url: "projects/app-redesign.html",
  },

  /* ----- 마케팅 ----- */
  {
    id: "ads",
    group: "main",
    title: "Meta · 네이버 광고 운영",
    tags: ["marketing"],
    thumb: "images/projects/ads/thumb.jpg",
    url: "projects/ads.html",
  },
];

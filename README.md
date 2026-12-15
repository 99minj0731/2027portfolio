# 2027portfolio

## 파일 구조

- `index.html` — 페이지 구조 (새 섹션은 `<div id="after-about">` 자리에 추가)
- `css/style.css` — 디자인
- `js/about-data.js` — **ABOUT ME 사진 목록 + 문구 (여기만 수정하면 됨)**
- `js/main.js` — 가로 스크롤 애니메이션
- `images/about/` — ABOUT ME 사진 넣는 폴더

## ABOUT ME 사진/문구 바꾸는 법

1. 사진을 `images/about/` 폴더에 넣는다 (예: `01.jpg` ~ `25.jpg`).
2. `js/about-data.js`의 `ABOUT_IMAGES` 목록에 파일 경로를 순서대로 적는다.
3. 같은 파일의 `ABOUT_CAPTIONS`에서 `from`(문구가 시작되는 사진 번호)과 `year`, `text`를 수정한다.
   - 다음 문구의 `from` 전까지 같은 문구가 유지된다.
   - 줄바꿈은 `\n`.

## 미리보기

`index.html`을 브라우저로 바로 열어도 되고, 로컬 서버로 열려면:

```
python -m http.server 5500
```

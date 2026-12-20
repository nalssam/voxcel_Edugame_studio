# Jua v18 (Google Fonts 배포본)

Google Fonts 가 Chrome 에 주는 woff2 조각 87개를 수정 없이 보관하고 `@font-face` 의 주소만 `./woff2/` 로 바꿨습니다.
`unicode-range` 는 Google 의 한글 동적 서브셋 그대로라 화면에 있는 글자의 조각만 브라우저가 요청합니다.
한글이 들어 있지 않은 조각은 없어 87개 전부(한글 86 + latin 1)입니다. 전체 874KB, 조각당 1.7~30KB.
학생 브라우저는 `fonts.googleapis.com`·`fonts.gstatic.com` 에 접속하지 않습니다.

- 원본 CSS: `https://fonts.googleapis.com/css2?family=Jua&display=swap` (2026-10-18, Chrome UA)
- 글꼴 원본: https://github.com/woowabros/Jua (google/fonts `ofl/jua`)
- 라이선스: SIL Open Font License 1.1, `OFL.txt`
- 저작권: Copyright 2018 The Jua Project Authors (BM JUA, Woowahan Brothers)

폴더 이름에 버전(v18 = Google Fonts API 판)을 박고 `vercel.json` 에서 1년 불변 캐시로 내보냅니다. 글꼴을 바꾸면 새 폴더 이름으로 두고 `index.html`·`tutorial.html` 의 `<link>` 를 고치세요.

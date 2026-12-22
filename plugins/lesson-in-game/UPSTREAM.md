# Lesson in Game 출처

[원본 저장소](https://github.com/OleksiiDotsenko/lesson-in-game) · 커밋 `01986910c771974b9494e11180ddc254fe8b5660` · MIT, Copyright (c) 2026 Oleksii Dotsenko · [LICENSE](LICENSE)

스킬 네 개, 교실용 게임 서버(`engine`), 예시 문제 묶음(`examples`)을 넣었습니다.

**원본과 다른 점**

- 소개 문서와 기획 문서, 그림은 넣지 않았습니다.
- `create-game/SKILL.md`에 이 저장소용 안내("This repository")를 더했습니다.
- 플러그인 정보 파일(`plugin.json`)은 이 저장소에 맞게 새로 썼습니다.
- 나머지 파일은 원본 그대로입니다.

**쓰기 전에 알아 둘 점**

- 처음 한 번 `engine/setup.js`가 npm 패키지(express, socket.io, qrcode)를 내려받습니다. 패키지는 이 저장소에 들어 있지 않습니다.
- 수업 때는 교사 노트북이 서버가 되어 같은 Wi-Fi의 기기가 접속합니다. 학교망이 기기끼리의 접속을 막으면 열리지 않습니다.
- 학생과 교사 화면의 글은 영어와 우크라이나어만 있습니다.

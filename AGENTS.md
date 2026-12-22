# 복셀 게임 스튜디오 작업 지침

- 사용자와 소통할 때는 한국어를 기본으로 사용하세요.
- 작업에 들어가기 전에 [README](README.md)와 [엔진과 게임 연결](docs/game-api.md)을 읽으세요.
- 새 게임을 기획하거나 기존 게임 구조를 확장할 때 [voxel-project-studio 스킬](.agents/skills/voxel-project-studio/SKILL.md)을 사용하세요. 게임 하나를 완성하거나 플레이 문제를 고칠 때 [game-agent 스킬](.agents/skills/game-agent/SKILL.md)을 사용하세요.
- [Game Studio 스킬 목록](docs/skills.md)에서 Three.js 구현, HUD 또는 플레이테스트 전용 스킬을 필요한 만큼 고르세요.
- [더한 재료 목록](docs/materials.md)의 스킬이 복셀 스타일 프롬프트와 다르게 안내하면 복셀 스타일을 우선하세요. 외부 패키지를 내려받는 단계는 사용자에게 먼저 물으세요.
- 게임 하나에만 필요한 기능은 해당 src/games/ 모듈에 구현하고, 여러 게임이 필요로 하는 입력과 렌더링은 src/studio.js를 재사용하세요. 새 게임의 이름, 설명, 표지, 모듈 경로는 src/catalog.js에 등록하세요.
- npm run check와 npm run build를 실행한 뒤 실제 브라우저에서 목록 → 플레이 → 종료 → 재진입을 확인하세요. 터치 조작을 바꾸면 좁은 화면에서 이동과 액션을 함께 시험하세요.
- GitHub Pages의 저장소 하위 경로를 지원하도록 웹 앱의 파일 경로는 상대 경로로 쓰세요. 테스트와 문서, 로컬 설정은 배포 폴더에 복사하지 마세요.
- 새 에셋의 출처와 사용 조건을 함께 기록하세요. 인증이나 실시간 기능을 추가할 때는 기존 독서숲마을 운영 환경과 분리된 프로젝트를 사용하세요.

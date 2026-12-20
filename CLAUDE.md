# Claude Code로 복셀 게임 개발

[AGENTS.md](AGENTS.md)의 프로젝트 공통 지침을 따릅니다. Cloud 세션 설정은 [CLOUD.md](CLOUD.md), 게임의 런타임과 등록 방법은 [docs/game-api.md](docs/game-api.md)를 먼저 확인합니다.

| 작업 | 불러올 스킬 |
|---|---|
| 기존 스튜디오에서 새 3D 게임을 설계 | [.agents/skills/voxel-project-studio/SKILL.md](.agents/skills/voxel-project-studio/SKILL.md) |
| 기존 게임의 조작·충돌·카메라 수정 | [.agents/skills/game-agent/SKILL.md](.agents/skills/game-agent/SKILL.md) |
| 프로젝트 기획과 장르별 워크플로 선택 | [game-studio](plugins/voxel-edugame-studio/skills/game-studio/SKILL.md) |
| 상태·입력·저장 구조 | [web-game-foundations](plugins/voxel-edugame-studio/skills/web-game-foundations/SKILL.md) |
| Three.js 구현·최적화 | [three-webgl-game](plugins/voxel-edugame-studio/skills/three-webgl-game/SKILL.md) |
| 모바일 HUD와 UI | [game-ui-frontend](plugins/voxel-edugame-studio/skills/game-ui-frontend/SKILL.md) |
| 실제 브라우저 플레이 검수 | [game-playtest](plugins/voxel-edugame-studio/skills/game-playtest/SKILL.md) |

필요한 SKILL.md가 자동으로 로드되지 않는 도구에서는 위 파일을 직접 읽고 적용합니다. 새 게임은 src/games/에 구현하고 src/catalog.js에 등록합니다. 마지막에는 npm run check, npm run build와 실제 브라우저 실행을 확인합니다.

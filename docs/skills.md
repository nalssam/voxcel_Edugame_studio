# 복셀 게임 개발 스킬

OpenAI Game Studio에서 복셀 웹 게임에 맞는 스킬 다섯 가지를 골라 로컬 플러그인 하나에 묶었습니다. 원본에서 달라진 범위와 라이선스는 [UPSTREAM.md](../plugins/voxel-edugame-studio/UPSTREAM.md)에 있습니다.

| 스킬 | 사용 시점 |
|---|---|
| [game-studio](../plugins/voxel-edugame-studio/skills/game-studio/SKILL.md) | 게임 목표, 핵심 플레이, 기술 구성과 검수 흐름을 정할 때 |
| [web-game-foundations](../plugins/voxel-edugame-studio/skills/web-game-foundations/SKILL.md) | 렌더링과 게임 상태, 입력·저장·성능의 경계를 정할 때 |
| [three-webgl-game](../plugins/voxel-edugame-studio/skills/three-webgl-game/SKILL.md) | 복셀 맵, 카메라, 애니메이션, 충돌과 WebGL을 구현할 때 |
| [game-ui-frontend](../plugins/voxel-edugame-studio/skills/game-ui-frontend/SKILL.md) | 모바일 조이스틱, HUD, 인벤토리와 시작 화면을 만들 때 |
| [game-playtest](../plugins/voxel-edugame-studio/skills/game-playtest/SKILL.md) | 브라우저에서 입력, 게임 진행과 화면 잘림을 확인할 때 |

[프로젝트 제작](../.agents/skills/voxel-project-studio/SKILL.md)과 [프로젝트 디버깅](../.agents/skills/game-agent/SKILL.md)은 기존 저장소용 스킬입니다. 각각 `$voxel-project-studio`와 `$game-agent`로 호출할 수 있습니다.

## 한 번에 연결하기

- **Codex 데스크톱**에서 이 저장소를 열고 플러그인 디렉터리의 로컬 목록에서 **Voxel Edugame Studio**를 선택합니다. 목록은 [.agents/plugins/marketplace.json](../.agents/plugins/marketplace.json)에, 패키지는 [plugins/voxel-edugame-studio](../plugins/voxel-edugame-studio)에 있습니다.
- **Codex CLI**에서 로컬 marketplace를 명시적으로 추가하려면 저장소 루트에서 `codex plugin marketplace add .`를 실행합니다.
- **Cloud 세션 또는 Claude Code**에서 패키지를 설치하기 어려우면 표의 링크에 있는 SKILL.md를 읽도록 처음에 지정합니다. 세션은 저장소 안의 관련 파일을 함께 읽을 수 있습니다.

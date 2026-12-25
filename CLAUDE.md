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
| 복셀 스타일 입히기 | [voxel-style](plugins/voxel-edu-kit/skills/voxel-style/SKILL.md) |
| 복셀 모형(.vox) 제작 | [voxel-modeling](plugins/voxel-modeling/skills/voxel-modeling/SKILL.md) |
| 복셀 색과 해상도, 모형 설계 | [voxel-art](plugins/voxel-art/skills/voxel-art/SKILL.md) |
| 메싱, 프레임이 떨어지는 문제 | [voxel-meshing](plugins/voxel-engine-kit/skills/voxel-meshing/SKILL.md) |
| 청크 로딩, 블록 충돌과 파괴 | [voxel-world](plugins/voxel-engine-kit/skills/voxel-world/SKILL.md) |
| 부품 리깅, GLB·FBX 변환 | [voxel-rig-export](plugins/voxel-engine-kit/skills/voxel-rig-export/SKILL.md) |
| 타격감, 카메라 흔들림 | [game-feel](plugins/gamedev-skills/skills/game-feel/SKILL.md) |
| 별도의 새 Three.js 게임 프로젝트 | [threejs-game-director](plugins/threejs-game-skills/skills/threejs-game-director/SKILL.md) |
| 효과음 | [plinkfx](plugins/plinkfx/skills/plinkfx/SKILL.md) |
| 도트 그림과 팔레트 | [pixel-art-sprites](plugins/pixel-art-sprites/skills/pixel-art-sprites/SKILL.md) |
| 픽셀 캐릭터와 이펙트 새로 그리기(요금이나 사용량이 듦) | [generate2dsprite](plugins/agent-sprite-forge/skills/generate2dsprite/SKILL.md) |
| 그림 한 장으로 동작 시트 만들기(요금이나 사용량이 듦) | [sprite-gen](plugins/sprite-gen/skills/sprite-gen/SKILL.md) |
| 수업 게이미피케이션 설계 | [gamify-plan](plugins/voxel-edu-kit/skills/gamify-plan/SKILL.md) |
| 반 전체 실시간 퀴즈 | [create-game](plugins/lesson-in-game/skills/create-game/SKILL.md) |

필요한 SKILL.md가 자동으로 로드되지 않는 도구에서는 위 파일을 직접 읽고 적용합니다. 새 게임은 src/games/에 구현하고 src/catalog.js에 등록합니다. 마지막에는 npm run check, npm run build와 실제 브라우저 실행을 확인합니다.

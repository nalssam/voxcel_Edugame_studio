# 더한 재료와 스킬

기존 게임 여섯 가지, 복셀 스타일 프롬프트, Game Studio 스킬 다섯 가지에 더한 재료입니다.

## 파일째 넣은 것

| 묶음 | 하는 일 | 원본 | 라이선스 |
|---|---|---|---|
| [voxel-edu-kit](../plugins/voxel-edu-kit) | 복셀 스타일 입히기, 수업 게이미피케이션 설계 | 날쌤 자료 | [출처](../plugins/voxel-edu-kit/UPSTREAM.md) |
| [voxel-modeling](../plugins/voxel-modeling) | 복셀 모형(.vox)을 코드로 만들고 검사 | [Festus26](https://github.com/Festus26/voxel-modeling-agent-skill) | MIT |
| [threejs-game-skills](../plugins/threejs-game-skills) | 기획, 조작감, 그래픽, 이펙트, UI, 디버깅, 출시 점검 스킬 7개 | [majidmanzarpour](https://github.com/majidmanzarpour/threejs-game-skills) | MIT |
| [plinkfx](../plugins/plinkfx) | 효과음 303개와 효과음 제작 스킬 | [maximilianfeix](https://github.com/maximilianfeix/plinkfx) | 코드 MIT, 소리 CC0 |
| [voxel-engine-kit](../plugins/voxel-engine-kit) | 메싱과 프레임 분석, 청크·충돌·파괴, 부품 리깅과 GLB 내보내기 | 이 저장소에서 새로 씀 | [출처](../plugins/voxel-engine-kit/UPSTREAM.md) |
| [voxel-art](../plugins/voxel-art) | 팔레트, 해상도, 실루엣, 메시 변환, 엔진 연동 | [omer-metin](https://github.com/omer-metin/skills-for-antigravity) | Apache-2.0 |
| [gamedev-skills](../plugins/gamedev-skills) | 타격감, 카메라, 레벨, 퍼즐·타워 디펜스 같은 장르별 스킬 29개 | [gamedev-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | Apache-2.0 |
| [game-perf](../plugins/game-perf) | 코드에서 프레임이 떨어지는 패턴 10가지 찾기 | [gykim80](https://github.com/gykim80/andrew_game_perf) | MIT |
| [papercraft](../plugins/papercraft) | 팝업북 느낌의 게임과 장면 만들기 | [날쌤 포크](https://github.com/nalssam/papercraft) | MIT |
| [game-studio-agents](../plugins/game-studio-agents) | 기획, 레벨, 아트, 사운드, 접근성 담당 에이전트 17명 | [날쌤 포크](https://github.com/nalssam/Claude-Code-Game-Studios) | MIT |
| [blender-voxel-export](../plugins/blender-voxel-export) | Blender 리깅, 애니메이션, GLB·FBX 내보내기 스킬 6개 | [EL4CTEO](https://github.com/EL4CTEO/blender-skills) | MIT |
| [bevy-voxel](../plugins/bevy-voxel) | Bevy 엔진용 복셀 데이터와 청크 메싱 스킬 3개 | [chrisgliddon](https://github.com/chrisgliddon/bevy-skills) | MIT |
| [agent-sprite-forge](../plugins/agent-sprite-forge) | 스프라이트, 2D 맵, 영상으로 만든 동작, 코드로 그린 도트 그림 스킬 5개 | [날쌤 포크](https://github.com/nalssam/agent-sprite-forge) | MIT |
| [sprite-gen](../plugins/sprite-gen) | 캐릭터 그림 한 장으로 투명 배경 동작 시트 만들기 | [aldegad](https://github.com/aldegad/sprite-gen) | Apache-2.0 |
| [pixel-art-sprites](../plugins/pixel-art-sprites) | 도트 찍기, 팔레트, 동작 프레임, 타일 | [omer-metin](https://github.com/omer-metin/skills-for-antigravity) | Apache-2.0 |
| [미코노스 프롬프트](prompts/mykonos-island) | 섬마을 짓기 게임을 만드는 영문 프롬프트 | [boona13](https://github.com/boona13/mykonos-island-voxels) | MIT |
| [lesson-in-game](../plugins/lesson-in-game) | 학생들이 QR로 들어오는 반 전체 퀴즈 게임 | [OleksiiDotsenko](https://github.com/OleksiiDotsenko/lesson-in-game) | MIT |

## 주제별로 고르기

| 하려는 일 | 먼저 볼 스킬 |
|---|---|
| 면 합치기, 마칭 큐브, 청크 컬링, 프레임 분석 | [voxel-meshing](../plugins/voxel-engine-kit/skills/voxel-meshing/SKILL.md), 코드 점검은 [game-perf](../plugins/game-perf/skills/game-perf/SKILL.md) |
| 팔레트, 카메라 거리에 맞춘 해상도, 32×32×32 가독성 | [voxel-art](../plugins/voxel-art/skills/voxel-art/SKILL.md), 이 저장소의 그림체는 [voxel-style](../plugins/voxel-edu-kit/skills/voxel-style/SKILL.md) |
| 리깅, 동작, GLB·FBX 변환과 엔진 가져오기 | [voxel-rig-export](../plugins/voxel-engine-kit/skills/voxel-rig-export/SKILL.md), Blender는 [blender-export-pipelines](../plugins/blender-voxel-export/skills/blender-export-pipelines/SKILL.md) |
| 청크 로딩, 충돌, 파괴 | [voxel-world](../plugins/voxel-engine-kit/skills/voxel-world/SKILL.md) |
| 히트스톱, 카메라 흔들림, 소리 | [game-feel](../plugins/gamedev-skills/skills/game-feel/SKILL.md), 효과음은 [plinkfx](../plugins/plinkfx/skills/plinkfx/SKILL.md) |
| 수업 목표와 게임 연결 | [gamify-plan](../plugins/voxel-edu-kit/skills/gamify-plan/SKILL.md) |
| 픽셀 스타일 캐릭터와 스프라이트 시트 | 도트와 팔레트 요령은 [pixel-art-sprites](../plugins/pixel-art-sprites/skills/pixel-art-sprites/SKILL.md), 새로 그리기는 [generate2dsprite](../plugins/agent-sprite-forge/skills/generate2dsprite/SKILL.md), 있는 그림을 움직이기는 [sprite-gen](../plugins/sprite-gen/skills/sprite-gen/SKILL.md) |

## 링크로 연결한 것

| 저장소 | 쓰는 때 | 넣지 않은 이유 |
|---|---|---|
| [2DtoVoxel](https://github.com/NangManCatDev/2DtoVoxel) (MIT) | 그림 한 장을 복셀 모형으로 바꿀 때 | 따로 설치해 쓰는 프로그램이고, 만들 때마다 Claude 사용량이 든다. |
| [Safety-Craft](https://github.com/ll7098ll/Safety-Craft) (MIT) | 교과 내용을 복셀 게임에 넣은 예시를 볼 때 | 완성된 게임이라 참고만 한다. |
| [Mykonos Island Voxels](https://github.com/boona13/mykonos-island-voxels) (MIT) | 섬 짓기 게임을 실행해 보거나 고칠 때 | 완성된 게임이고 전체가 84MB다. 프롬프트만 넣었다. |
| [Claude-Code-Game-Studios](https://github.com/nalssam/Claude-Code-Game-Studios) (MIT, 날쌤 포크) | 에이전트 49개와 작업 순서까지 갖춘 틀로 새 게임을 만들 때 | 통째로 복제해 새 프로젝트로 쓰는 틀이다. 에이전트 17개만 넣었다. |
| [raea](https://github.com/nalssam/raea) (FSL-1.1, 날쌤 포크) | 영상, 모션 그래픽, 3D를 코드로 만들 때 | 경쟁 제품에 쓰지 못하는 조건이 붙은 라이선스이고, 따로 설치하는 엔진이다. |
| [Godot](https://github.com/nalssam/godot) (MIT, 날쌤 포크) | 설치형 게임이나 큰 3D 게임을 만들 때 | 게임 엔진 전체 소스다. [공식 사이트](https://godotengine.org)에서 설치해 쓴다. |
| [GDevelop](https://github.com/nalssam/GDevelop) (MIT, 이름과 로고 제외, 날쌤 포크) | 학생이 코딩 없이 게임을 만들 때 | 게임 제작 프로그램 전체 소스다. [공식 사이트](https://gdevelop.io)에서 바로 쓴다. |
| [Ren'Py](https://github.com/nalssam/renpy) (MIT와 LGPL 등, 날쌤 포크) | 선택지가 있는 이야기 게임을 만들 때 | 게임 엔진 전체 소스이고 부분마다 라이선스가 다르다. [공식 사이트](https://www.renpy.org)에서 설치해 쓴다. |
| [한국 초등 학습지도](https://github.com/nalssam/korean-elementary-learning-map) (MIT, 날쌤 포크) | 게임 문제를 성취기준에 맞출 때 | 게임이 아닌 교육과정 데이터이고 용량이 크다. |

## 설치

Claude Code에서는 아래처럼 목록을 추가하고 필요한 묶음만 설치합니다.

```
/plugin marketplace add nalssam/voxcel_Edugame_studio
/plugin install voxel-edu-kit@nalssam-voxel
```

Codex에서는 저장소 루트에서 `codex plugin marketplace add .`를 실행하고 목록에서 고릅니다.

## 알아 둘 점

- 이 스튜디오는 Three.js r152를 씁니다. threejs-game-skills의 예제는 r184 기준이라 코드를 그대로 붙이면 맞지 않을 수 있습니다.
- gamedev-skills의 Three.js 스킬과 papercraft의 틀도 r187 기준입니다. voxel-engine-kit의 코드는 r152에서 확인했습니다.
- gamedev-skills와 threejs-game-skills는 다루는 범위가 겹칩니다. 이 스튜디오의 게임을 고칠 때는 처음부터 있던 [Game Studio 스킬](skills.md)을 먼저 쓰고, 모자란 주제만 골라 씁니다.
- plinkfx의 명령줄 도구와 lesson-in-game의 서버는 처음 쓸 때 npm에서 패키지를 내려받습니다.
- lesson-in-game의 화면 글은 영어와 우크라이나어만 있습니다. 문제는 한국어로 쓸 수 있습니다.
- agent-sprite-forge와 sprite-gen은 그림을 외부 서비스로 만들어 구독 사용량이나 요금이 듭니다. agent-sprite-forge는 API 키가 설정돼 있으면 그림마다 묻지 않고 씁니다. 쓰기 전에 [agent-sprite-forge 비용](../plugins/agent-sprite-forge/UPSTREAM.md)과 [sprite-gen 비용](../plugins/sprite-gen/UPSTREAM.md)을 봅니다.
- 내려받기 ZIP 두 개에는 이 재료가 들어 있지 않습니다.

# 더한 재료와 스킬

기존 게임 여섯 가지, 복셀 스타일 프롬프트, Game Studio 스킬 다섯 가지에 더한 재료입니다.

## 파일째 넣은 것

| 묶음 | 하는 일 | 원본 | 라이선스 |
|---|---|---|---|
| [voxel-edu-kit](../plugins/voxel-edu-kit) | 복셀 스타일 입히기, 수업 게이미피케이션 설계 | 날쌤 자료 | [출처](../plugins/voxel-edu-kit/UPSTREAM.md) |
| [voxel-modeling](../plugins/voxel-modeling) | 복셀 모형(.vox)을 코드로 만들고 검사 | [Festus26](https://github.com/Festus26/voxel-modeling-agent-skill) | MIT |
| [threejs-game-skills](../plugins/threejs-game-skills) | 기획, 조작감, 그래픽, 이펙트, UI, 디버깅, 출시 점검 스킬 7개 | [majidmanzarpour](https://github.com/majidmanzarpour/threejs-game-skills) | MIT |
| [plinkfx](../plugins/plinkfx) | 효과음 303개와 효과음 제작 스킬 | [maximilianfeix](https://github.com/maximilianfeix/plinkfx) | 코드 MIT, 소리 CC0 |
| [lesson-in-game](../plugins/lesson-in-game) | 학생들이 QR로 들어오는 반 전체 퀴즈 게임 | [OleksiiDotsenko](https://github.com/OleksiiDotsenko/lesson-in-game) | MIT |

## 링크로 연결한 것

| 저장소 | 쓰는 때 | 넣지 않은 이유 |
|---|---|---|
| [2DtoVoxel](https://github.com/NangManCatDev/2DtoVoxel) (MIT) | 그림 한 장을 복셀 모형으로 바꿀 때 | 따로 설치해 쓰는 프로그램이고, 만들 때마다 Claude 사용량이 든다. |
| [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache-2.0) | 퍼즐, 타워 디펜스 같은 장르별 스킬이 필요할 때 | 82개 가운데 다른 엔진용이 많아 원본에서 골라 설치하는 편이 낫다. |
| [Claude-Code-Game-Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (MIT) | 큰 게임을 여러 에이전트로 만들 때 | 통째로 복제해 새 프로젝트로 쓰는 틀이다. |
| [Safety-Craft](https://github.com/ll7098ll/Safety-Craft) (MIT) | 교과 내용을 복셀 게임에 넣은 예시를 볼 때 | 완성된 게임이라 참고만 한다. |

## 설치

Claude Code에서는 아래처럼 목록을 추가하고 필요한 묶음만 설치합니다.

```
/plugin marketplace add nalssam/voxcel_Edugame_studio
/plugin install voxel-edu-kit@nalssam-voxel
```

Codex에서는 저장소 루트에서 `codex plugin marketplace add .`를 실행하고 목록에서 고릅니다.

## 알아 둘 점

- 이 스튜디오는 Three.js r152를 씁니다. threejs-game-skills의 예제는 r184 기준이라 코드를 그대로 붙이면 맞지 않을 수 있습니다.
- plinkfx의 명령줄 도구와 lesson-in-game의 서버는 처음 쓸 때 npm에서 패키지를 내려받습니다.
- lesson-in-game의 화면 글은 영어와 우크라이나어만 있습니다. 문제는 한국어로 쓸 수 있습니다.
- 내려받기 ZIP 두 개에는 이 재료가 들어 있지 않습니다.

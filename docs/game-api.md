# 게임 모듈 연결

| 바꿀 부분 | 파일 |
|---|---|
| 앱 이름, 한 판의 제한 시간, 게임 카드 | src/catalog.js |
| UI 레이아웃, HUD와 터치 버튼 | index.html, studio.css |
| Three.js 렌더러, 프레임 루프, 조작, 퀴즈와 게임 전환 | src/studio.js |
| 맵, 캐릭터, 적, 카메라, 충돌, 게임 규칙 | src/games/<게임-id>.js |
| 브라우저에서 재생하는 효과음·배경음 | src/audio.js |
| 퀴즈 문항 | assets/data/questions.json |

## 새 게임을 한 판 열기

1. examples/mini-crystal-trail.js를 src/games/mini-crystal-trail.js로 복사한다.
2. src/catalog.js의 games 객체에 다음 항목을 추가한다.

```js
'mini-crystal-trail': {
  name: '수정 탐험',
  title: '수정을 찾아서',
  description: '복셀 정원에서 수정 세 개를 모아요.',
  help: '조이스틱 또는 방향키로 움직이고, 스페이스를 누른 채 달려요.',
  cover: 'assets/play/dungeon.webp',
  companion: 'assets/art-v1/avatar-rabbit.webp',
  module: 'src/games/mini-crystal-trail.js',
},
```

3. `npm run check`를 실행하고 `npm start`를 다시 실행한다. 게임을 메뉴에서 고르거나 `?game=mini-crystal-trail`을 연다. 이후 표지를 새 이미지로 교체한다.

새 모듈은 `window.VoxelGames['mini-crystal-trail'] = function (g) { ... }` 형태로 등록한다. 스튜디오가 Three.js와 런타임 객체 `g`를 준비한다. 게임이 `update(dt, time)`을 제공하면 프레임 루프에서 호출한다. `dt`와 `time` 단위는 초다.

| 기능 | 호출과 규칙 |
|---|---|
| 장면과 카메라 | `g.scene`, `g.camera`, `g.renderer`. 최초 시점과 카메라 추적은 게임이 설정한다. |
| 블록 생성 | `g.box(parent, color, x, y, z, width, height, depth)`는 부모에 큐브 메시를 추가한다. |
| 반복 블록 | `g.batch(group)`은 그룹의 블록을 한 InstancedMesh로 묶는다. 개별 이동과 판정이 필요한 액터는 따로 둔다. |
| 조작 버튼 | `g.controls({stick: true, buttons: [['Space','점프']]})`. `g.axes()`는 정규화된 `x, y` 방향을 돌려준다. 조이스틱과 방향키/WASD가 연결된다. |
| 동시 입력 | `g.down('Space')`는 누르는 동안 참이다. `g.press('Space')`는 눌렀을 때 한 번 소비한다. 이동과 액션을 같은 업데이트에서 각각 처리한다. |
| 포인팅 | 게임의 `tap(x, y)`는 -1부터 1 범위의 화면 좌표를 받는다. `drag(dx, dy)`는 픽셀 변화량을 받는다. `resize(w, h)`는 CSS 픽셀을 받는다. |
| HUD | `g.stats(['체력 10'])`, `g.progress(0.5)`, `g.tip('...')`, `g.toast('...')`, `g.meter(0.5, '게이지')` |
| 퀴즈·종료 | `g.ask('정답 보상 안내', onCorrect)`는 문제를 열고 맞힌 뒤 계속하기를 누르면 콜백을 실행한다. `g.end(true, '결과')`는 완료 화면을 연다. |
| 오디오와 정리 | `g.sfx('coin')` 등은 현재 설정을 따른다. 추가로 만든 DOM·리스너·타이머는 `dispose()` 또는 `g.abort.signal`로 정리한다. |

기존 게임에는 `g.party`, `g.race` 같은 선택적 멀티플레이 연결 지점이 남아 있다. 이 프로젝트는 해당 전송 모듈을 연결하지 않으므로 브라우저에서 혼자 플레이한다. 서버 모드를 추가할 경우 인증, 방별 전송, 재입장, 채점과 보상 판정을 새 앱에서 정의한다.

## 퀴즈 데이터

`id`는 문항 고유 번호다. `grade`는 3~12, `answer`는 `choices` 배열에서 정답의 위치이며 0부터 센다. `type`은 표시 분류, `explanation`은 정답 해설이다. 브라우저에 제공하는 이 문항 파일에는 정답이 포함되므로 공개 연습 문제에 알맞다.

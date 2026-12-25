# 복셀 게임 스튜디오

독서숲마을의 Three.js 복셀 게임을 새 저장소에서 실행하고 개조할 수 있게 옮긴 웹 게임 스타터입니다. **몬스터 디펜스, 카트 레이싱, 하늘탑, 미로 던전, 별빛 슈팅**을 바로 플레이할 수 있습니다. 게임과 예시 퀴즈, 배경음·효과음, 글꼴을 로컬 파일로 제공합니다.

첫 화면에는 이 프로젝트에서 만든 **바람정원의 수정**을 배치했습니다. 수호석을 피하고 수정 여섯 개를 모아 정원의 문을 여는 게임입니다.

## 내려받기

[프로젝트 전체 스타터 ZIP](https://github.com/nalssam/voxcel_Edugame_studio/raw/refs/heads/main/downloads/voxel-edugame-studio-starter.zip) · [Game Studio 스킬 플러그인 ZIP](https://github.com/nalssam/voxcel_Edugame_studio/raw/refs/heads/main/downloads/voxel-edugame-studio-plugin.zip)

## 내 컴퓨터에서 실행

Node.js 20 이상과 WebGL을 지원하는 브라우저가 필요합니다. Node.js 22 환경을 기준으로 배포합니다.

```bash
npm start
```

브라우저에서 [http://127.0.0.1:4173](http://127.0.0.1:4173)을 엽니다. 파일을 바꾼 뒤에는 서버를 다시 시작해 `dist/`를 갱신합니다. 포트는 `PORT`로 바꿀 수 있습니다.

- `npm run check`는 게임 등록, 에셋 경로, 퀴즈 형식과 자바스크립트 구문을 확인합니다.
- `npm run build`는 정적 배포본을 `dist/`에 만듭니다.
- 서버 환경 변수를 바꾸지 않으면 본인 컴퓨터에서만 개발 서버를 열 수 있습니다. Cloud에서는 환경에 설정된 HTTP 포트와 `HOST=0.0.0.0`을 사용해 미리볼 수 있습니다.

## 새 GitHub 저장소에 발행

1. ZIP을 풀고 **README.md가 있는 프로젝트 폴더의 내용**을 새 저장소의 루트에 올립니다. `.github`와 `.agents` 폴더도 함께 올립니다.
2. GitHub 저장소 **Settings → Pages**의 **Source**에서 **GitHub Actions**를 선택합니다. Pages를 처음 설정했다면 **Actions → Deploy game to GitHub Pages → Run workflow**를 실행합니다.
3. 새 버전을 배포하려면 같은 워크플로를 다시 실행합니다. 생성된 주소는 일반적으로 `https://계정.github.io/저장소/`입니다.

Vercel에서 Git 저장소를 연결하면 main을 업데이트할 때 빌드할 수 있습니다. 새 프로젝트를 연결할 경우 Build Command를 `npm run build`, Output Directory를 `dist`로 설정합니다.

## 다음 세션에서 개발 이어가기

새 Cloud 세션이나 로컬에서 새 저장소를 열고 아래처럼 지시해 보세요.

> $voxel-project-studio로 복셀 퍼즐 게임을 새로 만들어 줘. 정원에서 열쇠를 찾아 문을 여는 작은 맵 하나부터 시작해. 키보드와 터치 조작을 연결하고, 실행되는 화면까지 검증해 줘.

> $game-agent로 하늘탑의 이동 중 점프를 검수해 줘. 데스크톱 키보드와 모바일 두 손 조작에서 재현하고, 문제를 고친 뒤 첫 발판에 착지하는 것까지 확인해 줘.

스킬은 [voxel-project-studio](.agents/skills/voxel-project-studio/SKILL.md), [game-agent](.agents/skills/game-agent/SKILL.md)에 있습니다. Codex가 스킬을 자동으로 찾지 못하면 해당 `SKILL.md` 경로를 첫 메시지에 지정하세요. [AGENTS.md](AGENTS.md)는 저장소의 작업 안내입니다.

[Cloud 실행](CLOUD.md) · [Claude Code 지침](CLAUDE.md) · [Game Studio 스킬 다섯 가지](docs/skills.md) · [복셀 스타일 리스타일 프롬프트](docs/prompts/README.md)

[더한 재료와 스킬 목록](docs/materials.md) · 복셀 모형과 메싱, 청크와 파괴, 리깅과 GLB, 픽셀 캐릭터와 스프라이트, 타격감과 장르별 설계, 효과음 303개, 반 전체 퀴즈 게임, 수업 게이미피케이션 설계

## 내 게임으로 개조

- 앱 이름과 게임 카드는 `src/catalog.js`에서 바꿉니다.
- 디펜스 규칙은 `src/games/defense.js`, 카트는 `src/games/kart.js`처럼 게임별로 나뉘어 있습니다.
- [게임 모듈 안내](docs/game-api.md)를 따라 수정 탐험 예제를 등록하면 새 게임을 하나 추가할 수 있습니다.
- 혼자 하기에서 바로 시작하며 교사 수업방, 학생 로그인, DB, 외부 API를 요구하지 않습니다. 멀티플레이는 새 앱의 기능으로 연결할 수 있습니다.

[원본 범위와 에셋 사용 조건](THIRD_PARTY_NOTICES.md)

# Cloud 세션에서 이어서 개발

1. Codex Cloud의 새 작업에 GitHub 저장소 **nalssam/voxcel_Edugame_studio**를 선택합니다. 로컬에서 이어갈 때는 저장소를 복제한 뒤 해당 폴더에서 Codex 또는 Claude Code를 엽니다.
2. Node.js 22를 사용합니다. 초기 설정 명령은 `npm run check`와 `npm run build`면 충분합니다. 앱 실행에 별도 데이터베이스 계정이나 환경 비밀 값은 필요하지 않습니다.
3. 화면을 보려면 Cloud 환경에 설정한 HTTP 포트를 사용해 개발 서버를 엽니다.

```bash
HOST=0.0.0.0 PORT=3000 npm start
```

HTTP 미리보기 포트가 3000이 아니면 `PORT`만 바꿉니다. 로컬에서는 `npm start`로 127.0.0.1:4173에 시작합니다.

## 새 작업 시작 예시

> AGENTS.md와 docs/game-api.md를 읽고 $voxel-project-studio로 복셀 게임을 추가해 줘. 새 게임은 절벽 위에서 수정을 모아 다리를 여는 짧은 탐험이야. 원래 게임을 유지하고 모바일 이동과 버튼 동시 입력을 확인해 줘.

> $game-agent로 새 맵의 첫 발판 착지를 검수해 줘. 실제 플레이 화면에서 데스크톱 키보드와 두 손 터치 조작을 확인해 줘.

## 플러그인 사용

프로젝트의 [스킬 목록](docs/skills.md)에서 필요한 스킬을 고릅니다. 저장소의 로컬 marketplace에는 Voxel Edugame Studio 패키지 하나가 등록되어 있습니다. Codex 데스크톱의 플러그인 디렉터리에서 그 패키지를 설치하거나 스킬의 SKILL.md를 새 세션에서 직접 읽을 수 있습니다. 원격 Cloud 세션에서는 저장소에 있는 스킬 파일을 읽는 방식으로도 같은 흐름을 쓸 수 있습니다.

## 배포

Vercel에 이 GitHub 저장소를 연결한 경우 빌드 명령은 `npm run build`, 출력 디렉터리는 `dist`입니다. [GitHub Pages 실행 절차](README.md#새-github-저장소에-발행)도 사용할 수 있습니다. 새 게임 작업은 별도 브랜치에서 검수한 뒤 main에 반영합니다.

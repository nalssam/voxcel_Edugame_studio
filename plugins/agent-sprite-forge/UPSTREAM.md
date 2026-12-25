# Agent Sprite Forge 출처

[날쌤 포크](https://github.com/nalssam/agent-sprite-forge) · [원본 저장소](https://github.com/0x0funky/agent-sprite-forge) · 커밋 `5375f7d274acc40ef20638d9bcc9777dc6eba599` · MIT, Copyright (c) 2026 0x0funky · [LICENSE](LICENSE) · [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)

스킬 다섯 개를 고치지 않고 넣었습니다.

- **generate2dsprite:** 캐릭터, 소품, 이펙트 스프라이트
- **generate2dmap:** 위에서 보는 맵과 옆에서 보는 맵, 타일, 배경
- **video2dsprite:** 승인한 그림 한 장을 영상으로 움직인 뒤 스프라이트로 바꾸기
- **generate2dmedia:** 그림과 영상을 만드는 서비스 연결, 비용 기록
- **codeart2d:** 그림 서비스 없이 코드로 도트 그림 그리기

**넣지 않은 것:** 예시 원본과 데모(`src/` 126MB), 시험 파일, 여러 언어 README, 배포 도구. 스킬마다 공용 스크립트를 함께 담고 있어 빼도 스킬이 쓰는 파일은 그대로 있습니다.

**알아 둘 점**

- **비용:** OpenAI, Google Gemini, xAI, BytePlus, fal.ai의 API 키가 설정돼 있으면 **그림마다 묻지 않고** 그 키로 만듭니다. 기본 한도도 없습니다. 먼저 예상 비용을 보려면 `--dry-run`, 한도를 걸려면 `--budget-usd`나 `FORGE_MAX_PAID_REQUESTS`를 씁니다.
- 키가 없으면 컴퓨터에 로그인해 둔 Codex, Antigravity, Grok 명령줄 도구를 쓰고 그 구독의 사용량이 듭니다.
- codeart2d는 외부 서비스를 쓰지 않습니다. 사용자가 코드로 그려 달라고 하거나 쓸 수 있는 서비스가 없을 때만 동작합니다.
- Python 패키지 numpy, Pillow, scipy가 필요합니다([requirements.txt](requirements.txt)). 영상 작업에는 ffmpeg도 필요합니다.

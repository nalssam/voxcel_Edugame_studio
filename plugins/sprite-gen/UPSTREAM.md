# sprite-gen 출처

[원본 저장소](https://github.com/aldegad/sprite-gen) · 버전 4.7.0 · 커밋 `927b393b3a105346d21c9feff90345974e3d4d62` · Apache-2.0, Copyright 2026 Alex Kim · [LICENSE](LICENSE) · [NOTICE](NOTICE)

스킬 본문, 실행 코드, 글로 된 설명서를 고치지 않고 넣었습니다. [한국어 설명서](skills/sprite-gen/README.ko.md)가 함께 있습니다.

**넣지 않은 것:** 설명서용 그림과 데모(`docs/assets` 47MB), 시험 파일, 변경 기록, 배포용 스크립트, 다른 언어 README. 그래서 설명서의 예시 그림과 일부 링크는 열리지 않습니다. 그림은 원본 저장소에서 봅니다.

**설치**

명령을 쓰려면 스킬 폴더에 Python 3.11 이상 환경을 한 번 만듭니다. 플러그인을 업데이트하면 다시 만들어야 할 수 있습니다.

```
cd plugins/sprite-gen/skills/sprite-gen
python3 -m venv .venv && .venv/bin/pip install -e .
```

**알아 둘 점**

- **비용:** 기본은 Codex에 로그인한 ChatGPT 구독의 사용량을 씁니다. Codex가 API 키로 로그인돼 있으면 호출마다 요금이 듭니다. 바꿔 고를 수 있는 Grok, Higgsfield, Antigravity는 그 계정의 사용량을, OpenAI와 Gemini API는 호출마다 요금을 씁니다.
- `--provider cloud`는 원작자의 유료 서비스(SpriteGen 크레딧)입니다. 직접 고를 때만 동작합니다.
- Antigravity는 구글 약관과 FAQ의 설명이 서로 달라 [설명서](skills/sprite-gen/docs/gen.md)의 Terms 부분을 먼저 읽고 씁니다.
- 영상으로 동작을 만들 때는 ffmpeg와 img2webp가 필요합니다. 걷기와 달리기를 매끄럽게 잇는 RIFE는 830MB를 따로 내려받습니다.

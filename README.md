# Market Ledger

미국 장전 브리핑과 장마감 섹터 리포트를 긴 메신저 글 대신 빠르게 읽기 위한 반응형 웹 리더입니다.

## What it does

- 장전 / 장마감 리포트 분리
- 한 문장 결론 → 핵심 3개 → 일정 → 섹터 → 워치리스트 순서의 정보 계층
- 확인 조건과 무효화 조건을 종목마다 표시
- 출처를 본문과 함께 보존
- 모바일·데스크톱 및 라이트·다크 모드 지원
- JSON 한 파일로 브리핑을 추가하고 GitHub Pages로 자동 배포

## Local development

```bash
npm install
npm run dev
```

Production checks:

```bash
npm run lint
npm run build
npm run preview
```

## Publish a briefing

새 브리핑 JSON을 준비한 뒤 다음 명령으로 아카이브에 추가합니다.

```bash
npm run briefing:publish -- ./briefing.json
```

필수 필드와 타입을 확인한 후 `public/data/briefings.json`에 최신순으로 저장합니다. 동일한 `id`는 교체되며 최근 120개만 유지합니다.

## Deployment

`main` 브랜치에 push하면 GitHub Actions가 lint와 production build를 실행합니다. GitHub Pages가 활성화된 저장소에서는 검증된 `dist/`가 자동 배포됩니다.

## Data policy

현재 포함된 리포트는 UI 검증용 `DEMO` 데이터입니다. 실제 자동 브리핑은 원문 링크, America/Chicago 기준 업데이트 시각, 확인·무효화 조건을 포함해야 합니다. API 키와 인증정보는 저장소에 커밋하지 않습니다.

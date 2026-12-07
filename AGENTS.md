# AGENTS.md — 업무 말투 변환기 (biztalk_antigravity)

이 문서는 `biztalk_antigravity` 프로젝트의 개요와 Antigravity 에이전트가 개발 전 과정에서 반드시 준수해야 할 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **프로젝트명**: 업무 말투 변환기 (`biztalk_antigravity`)
- **프로젝트 성격**: 바이브 코딩(Vibe Coding) 기반 One Day 웹 서비스 프로젝트
- **핵심 목적**: 사용자가 일상적인 말투로 입력한 텍스트를 수신 대상(상사/임원, 타팀 동료, 고객/외부, 팀 내 동료)에 맞는 적절한 비즈니스 말투로 자동 변환
- **현재 상태**: 기획 문서(`개요서_업무말투변환기.md`, `PRD_업무말투변환기.md`), 에이전트 설정(`.agents/`) 및 **STEP 1(환경 준비) 완료**, **STEP 2(백엔드 구현 및 Upstage `solar-pro4` API 실시간 호출 검증) 완료**, **STEP 3(프론트엔드 구현 및 Playwright 브라우저 E2E 검증) 완료** (STEP 4 배포 대기)

### 핵심 아키텍처 및 기술 스택

| 영역 | 기술 | 비고 |
|------|------|------|
| 프론트엔드 | HTML5 / CSS3 / Vanilla JavaScript (ES6+) | 프레임워크 미사용 |
| 백엔드 | Python 3.11+ / FastAPI / Uvicorn | 정적 페이지(`index.html`) 라우팅 및 Swagger UI(`/docs`) 포함 |
| AI 연동 | `langchain` / `langchain-upstage` (`ChatUpstage`) | Upstage Solar 모델 사용 |
| 환경 변수 | `python-dotenv` | `.env` 내 `UPSTAGE_API_KEY` 관리 |
| 배포 | Git / GitHub / Vercel | 프론트엔드·백엔드 배포 |

### 핵심 기능 및 API 명세 요약

- **수신 대상 코드 (`target_audience`)**: `boss` (상사/임원), `colleague` (타팀 동료), `client` (고객/외부), `team` (팀 내 동료)
- **엔드포인트**:
  - `GET /health` → `{"status": "ok"}`
  - `POST /api/convert` → 요청 `{text, target_audience}` / 응답 `{converted_text, target_audience, original_text}`
  - `GET /docs` → FastAPI Swagger UI

---

## 2. 디렉토리 구조

### 현재 구조

```text
biztalk_antigravity/
├── .agents/
│   ├── mcp_config.json                 # github, context7, playwright MCP 설정
│   └── skills/
│       ├── frontend-design/SKILL.md    # UI 디자인 가이드 스킬
│       └── karpathy-guidelines/SKILL.md# LLM 코딩 실수 방지 스킬
├── .venv/                              # Python 3.12.10 가상환경 및 패키지 설치 완료
├── api/
│   └── index.py                        # Vercel 서버리스 함수 진입점 (backend/main.py 연결)
├── backend/
│   ├── main.py                         # FastAPI 앱, CORS, 정적 파일/라우터 연결 완료
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py                  # Pydantic 요청/응답 스키마 구현 완료
│   ├── prompts/
│   │   ├── __init__.py
│   │   └── templates.py                # 수신 대상 4종 시스템 프롬프트 구현 완료
│   ├── routers/
│   │   ├── __init__.py
│   │   └── convert.py                  # /api/convert 라우터 구현 완료
│   ├── services/
│   │   ├── __init__.py
│   │   └── tone_converter.py           # LangChain + ChatUpstage(solar-pro4) 연동 구현 완료
│   └── requirements.txt                # 의존성 최신 버전 명시 완료
├── docs/
│   └── plans/plan.md                   # STEP 1~2 구현 계획
├── frontend/
│   ├── index.html                      # 업무 말투 변환기 UI 마크업 구현 완료
│   ├── css/
│   │   └── style.css                   # 반응형·토큰 기반 스타일 구현 완료
│   └── js/
│       └── app.js                      # 대상 선택·API 호출·로딩·복사 로직 구현 완료
├── test_result/                        # Swagger 및 Playwright E2E 테스트 결과/보고서
├── .env                                # 환경 변수 (절대 조회/출력/커밋 금지)
├── .gitignore                          # .env, .venv/, __pycache__/, *.pyc, .DS_Store, node_modules/
├── AGENTS.md
├── PRD_업무말투변환기.md                 # 상세 요구사항 및 구현 명세
├── requirements.txt                    # Vercel 배포용 루트 Python 의존성 파일
├── vercel.json                         # Vercel 서버리스 함수(api/index.py)에 backend·frontend 포함 설정
└── 개요서_업무말투변환기.md              # 서비스 개요 및 실습 흐름
```

### 목표 구조 (`PRD_업무말투변환기.md` 기준)

```text
biztalk_antigravity/
├── .venv/                              # Python 가상환경
├── backend/
│   ├── main.py                         # FastAPI 앱, CORS, 정적 파일/라우터 연결
│   ├── requirements.txt                # 의존성 및 버전 명시
│   ├── models/schemas.py               # Pydantic 요청/응답 스키마
│   ├── prompts/templates.py            # 수신 대상별 시스템 프롬프트
│   ├── routers/convert.py              # /api/convert 라우터
│   └── services/tone_converter.py      # LangChain + Upstage Solar 연동 로직
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
└── ...
```

---

## 3. Antigravity 필수 준수 규칙

### 3-1. 개발 원칙 (PRD 3원칙 + Karpathy Guidelines)

1. **완료 기준 우선 및 범위 제한 (Scope Control)**
   - `PRD_업무말투변환기.md`의 완료 체크리스트와 필수 기능(`F-01`~`F-06`) 구현에만 집중한다.
   - PRD에서 명시적으로 제외한 기능(**로그인/회원 기능, 변환 이력 DB 저장, 과도한 디자인 고도화, 복잡한 에러 재시도 로직**)을 임의로 추가하지 않는다.
2. **조사 먼저, 구현 나중 (Research Before Coding)**
   - 외부 라이브러리나 API 연동 코드를 작성하기 전에 `context7` MCP 또는 공식 문서로 최신 패키지 버전, 임포트 경로, 모델명, 파라미터(`ChatUpstage` 등)를 먼저 확인하고 설명한다.
   - `backend/requirements.txt` 작성 시에도 최신 호환 버전을 확인해 명시한다.
3. **버그 분석 먼저, 수정 나중 (Diagnose Before Fixing)**
   - 오류 발생 시 임의로 코드를 수정하지 말고, **원인 분석을 먼저 사용자에게 설명한 뒤** 수정 방향에 합의하고 코드를 변경한다.
4. **단순함과 최소 변경 (Simplicity & Surgical Changes)**
   - 요청되지 않은 추상화, 불필요한 설정 분리, 과잉 엔지니어링을 지양한다.
   - 기존 코드를 수정할 때는 요청과 직접 관련된 부분만 변경하고 인접 코드나 문서를 임의로 손대지 않는다.

### 3-2. 구현 및 기술 규칙

1. **문서 간 불일치 사전 확인**
   - 현재 `개요서_업무말투변환기.md`(5~6장 `Solar-Pro3` 표기)와 `PRD_업무말투변환기.md`(`Solar-Pro4` / `model="solar-Pro4"` 표기) 사이에 모델명 표기 차이가 있으며, `PRD`에는 `backend/` + `frontend/` 분리 구조와 FastAPI 정적 페이지(`index.html`) 라우팅 및 Vercel 동시 배포가 함께 언급되어 있다.
   - 백엔드 모델명 지정 및 배포/라우팅 구조 구현 전에는 반드시 공식 Upstage 모델 ID를 확인하고 사용자에게 구현 방식을 확인받은 뒤 진행한다.
2. **프론트엔드 제약**
   - React, Vue, Tailwind 등 외부 프론트엔드 프레임워크나 번들러를 임의로 도입하지 않고 순수 HTML5 / CSS3 / ES6+ JavaScript로 구현한다.
   - UI 설계 시 `.agents/skills/frontend-design/SKILL.md`의 디자인 원칙을 참고하되, One Day MVP 범위를 넘는 과도한 복잡성은 피한다.
   - API URL(`API_BASE`) 등 환경에 따라 달라지는 값은 로컬/배포(Vercel) 환경 전환이 쉽도록 명확히 분리·안내한다.
3. **백엔드 및 API 규칙**
   - API 명세(`POST /api/convert`, `GET /health`)의 요청/응답 필드명(`text`, `target_audience`, `converted_text`, `original_text`)과 HTTP 상태 코드(200, 422, 500)를 임의로 변경하지 않는다.
   - CORS 설정은 로컬 개발 시 프론트엔드 호출이 막히지 않도록 구성하되, 배포 시 허용 출처(`allow_origins`) 제한 필요성을 안내한다.

### 3-3. 보안 및 환경 관리 규칙

- **`.env` 절대 보호**: `.env` 및 `.env.*` 파일의 내용을 읽거나, 터미널/응답에 출력하거나, Git에 커밋하지 않는다.
- **`.gitignore` 보완**: `.env`, `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/`가 `.gitignore`에 반영되어 있으며, 이후 추가 산출물 발생 시 누락 여부를 확인한다.
- **민감 정보 분리**: API 키(`UPSTAGE_API_KEY`)는 반드시 환경 변수(`python-dotenv`)로만 로드하며 소스 코드에 하드코딩하지 않는다.

### 3-4. 스킬, MCP 및 검증 규칙

- **스킬 활용**:
  - 코드 작성·리뷰 시 `.agents/skills/karpathy-guidelines/SKILL.md`를 따른다.
  - 프론트엔드 화면 구현 시 `.agents/skills/frontend-design/SKILL.md`를 참고한다.
- **MCP 서버 활용** (`.agents/mcp_config.json`):
  - `context7`: `fastapi`, `langchain`, `langchain-upstage`, `pydantic` 등 최신 문서 및 API 사용법 확인
  - `playwright`: 프론트엔드 화면 렌더링, 수신 대상 선택, 변환/로딩/복사 동작 E2E 검증
  - `github`: 레포지토리/이슈/PR 확인 시 활용 (사용자 확인 없는 커밋·푸시 금지)
- **완료 검증 기준**:
  - 백엔드 변경 후에는 서버 기동(`uvicorn`), `/health` 응답, `/docs` 접근 및 `/api/convert` 동작을 직접 확인한다.
  - 프론트엔드 변경 후에는 4종 수신 대상 토글, 로딩 상태, 결과 출력, 클립보드 복사 동작을 검증한다.
- **언어 규칙**: 모든 설명, 계획 보고, 코드 주석, 커밋 메시지 제안은 한국어를 기본으로 작성한다(필요 시 IT 전문 용어 영문 병기).

---

## 4. @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기

- 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
- 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요.
- `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.
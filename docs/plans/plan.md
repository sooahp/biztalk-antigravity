# 구현 계획: STEP 1. 환경 준비 & STEP 2. 백엔드 구현

> 대상 문서: [PRD_업무말투변환기.md](../../PRD_업무말투변환기.md), [AGENTS.md](../../AGENTS.md)  
> 원칙: 완료 기준 범위 준수(`F-01`~`F-06`), 조사 선행(Context7/공식 문서 확인 완료), 최소 변경

---

## 1. 사전 조사 결과 (Research Summary)

### 1) 로컬 환경 확인
- **Python**: `3.12.10` (요구사항 `3.11+` 충족)
- **Git**: `2.56.0.windows.4`, 원격 저장소 `origin` (`github.com/sooahp/biztalk-antigravity.git`) 연결 확인
- **`.env`**: 프로젝트 루트에 이미 존재(보안 규칙상 내용 미조회)
- **`.gitignore`**: 현재 `.env`만 등록되어 있어 `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/` 보완 필요

### 2) 라이브러리 및 공식 API 확인 (`context7` / PyPI 기준)
- **Upstage 공식 모델 ID** (`/websites/console_upstage_ai`):
  - `solar-pro3-260126`은 **2026-04-30부로 Deprecated** 되었으며, 공식 문서에서 `solar-pro4` 별칭(alias)으로 업그레이드를 안내함
  - 공식 모델 ID 표기는 소문자 **`solar-pro4`** (`PRD_업무말투변환기.md` 314행의 `model="solar-Pro4"` 대문자 `P`는 오타로 판단됨)
- **LangChain Upstage 연동**:
  - 패키지: `langchain-upstage` (`ChatUpstage`)
  - 사용 방식: `ChatUpstage(model="solar-pro4")` (`UPSTAGE_API_KEY` 환경 변수 자동 로드) + `SystemMessage` / `HumanMessage` (`langchain.messages` 또는 `langchain_core.messages`)
- **패키지 최신 버전 확인** (`requirements.txt` 명시 대상):
  - `fastapi==0.165.0`
  - `uvicorn==0.55.0`
  - `langchain==1.5.2`
  - `langchain-upstage==0.7.7`
  - `python-dotenv==1.2.4`
  - `pydantic==2.14.4` (또는 `>=2.12.0,<3.0.0` 호환 범위)
  - *(설치 시 `pip` 의존성 충돌 여부에 따라 호환 최신 버전으로 고정)*

---

## 2. 문서 간 불일치 사전 확인 사항 (승인 필요)

`AGENTS.md` §3-2에 따라 구현 전 아래 2가지 사항을 확인받고자 합니다.

1. **Upstage 모델 ID 확정**:
   - `개요서_업무말투변환기.md`의 `Solar-Pro3`는 공식 문서상 Deprecated 상태이며, PRD의 `solar-Pro4`는 대소문자 오타가 있습니다.
   - 공식 모델 ID인 **`solar-pro4`** 를 사용하고, `개요서_업무말투변환기.md`와 `PRD_업무말투변환기.md`의 표기도 최신화할지 확인이 필요합니다.
2. **정적 페이지(`index.html`) 라우팅 및 배포 구조 확정**:
   - PRD 체크리스트에는 `FastAPI 서버에 Static Page(index.html) 라우팅`과 `Vercel에 프론트엔드와 백엔드를 같이 배포`가 함께 명시되어 있습니다.
   - STEP 2에서 FastAPI(`backend/main.py`)에 `POST /api/convert`, `GET /health`, `/docs` 외에 `frontend/` 정적 파일 및 `GET /` → `index.html` 라우팅을 함께 구성할지 확인이 필요합니다. (STEP 3에서 `frontend/index.html` 생성 전까지는 파일 존재 시 서빙하도록 안전하게 처리 가능)

---

## 3. 단계별 실행 계획

### STEP 1. 환경 준비
1. **디렉토리 구조 생성**:
   - `backend/` (`models/`, `prompts/`, `routers/`, `services/`) 및 `frontend/` (`css/`, `js/`) 디렉토리 생성
   - Python 패키지 임포트용 `__init__.py` 배치 (필요 시)
2. **`.gitignore` 보완**:
   - `.env` 유지 + `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/` 추가
3. **`backend/requirements.txt` 작성**:
   - `fastapi`, `uvicorn`, `langchain`, `langchain-upstage`, `python-dotenv`, `pydantic` 버전 명시
4. **가상환경(`.venv`) 생성 및 패키지 설치** *(사용자 사전 승인 필요)*:
   - `python -m venv .venv`
   - `.venv\Scripts\python.exe -m pip install -r backend/requirements.txt`
   - 설치된 실제 패키지 버전 확인 후 `requirements.txt` 및 문서 동기화
5. **PRD 문서 체크리스트 갱신**:
   - STEP 1 완료 항목 체크

### STEP 2. 백엔드 구현 (STEP 1 완료 후 진행)
1. **`backend/models/schemas.py`**:
   - `ConvertRequest`: `text` (공백 제외 1자 이상 검증 → 빈 값 시 422), `target_audience` (`boss` | `colleague` | `client` | `team`)
   - `ConvertResponse`: `converted_text`, `target_audience`, `original_text`
2. **`backend/prompts/templates.py`**:
   - 4종 수신 대상(`boss`, `colleague`, `client`, `team`)별 시스템 프롬프트 `PROMPTS` 정의
3. **`backend/services/tone_converter.py`**:
   - `python-dotenv`로 `.env` 로드, `ChatUpstage(model="solar-pro4")` 호출 로직 구현
4. **`backend/routers/convert.py`**:
   - `POST /api/convert` 엔드포인트 구현 (성공 200, 입력 검증 오류 422, LLM 호출 실패 시 500 `{"detail": "LLM API 호출 중 오류가 발생했습니다."}`)
5. **`backend/main.py`**:
   - FastAPI 앱 생성, `CORSMiddleware` 설정, `GET /health` (`{"status": "ok"}`), `/api` 라우터 등록, 정적 페이지(`index.html`) 라우팅 구성
6. **검증 및 문서 최신화**:
   - `uvicorn main:app --port 8000` 실행 후 `/health`, `/docs`, `/api/convert`(422 및 실제 200 변환) 동작 확인
   - `PRD_업무말투변환기.md` 및 `AGENTS.md` 최신화

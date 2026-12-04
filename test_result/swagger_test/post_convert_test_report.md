# `POST /api/convert` Swagger UI 자동 테스트 결과 보고서

## 1. 테스트 개요

| 항목 | 내용 |
|---|---|
| 테스트 일시 | 2026-12-04 17:34 ~ 17:37 (KST) |
| 테스트 대상 | `http://localhost:8000/docs` → `POST /api/convert` |
| 테스트 도구 | Playwright MCP (`chromium`, headless) |
| 사용 모델 | Upstage `solar-pro4` |
| 공통 원문 (`text`) | `오늘 오후에 회의 자료 좀 보내줄 수 있어? 내일 아침까지 확인해야 해서 급해.` |

---

## 2. 테스트 결과 요약

| No | `target_audience` | 수신 대상 | HTTP Status | Content-Length | 결과 | 스크린샷 |
|---|---|---|---|---|---|---|
| 1 | `boss` | 상사/임원 | `200` | `343` | **PASS** | [post_convert_boss](./post_convert_boss-2026-12-04T08-35-49-996Z.png) |
| 2 | `colleague` | 타팀 동료 | `200` | `610` | **PASS** | [post_convert_colleague](./post_convert_colleague-2026-12-04T08-36-14-598Z.png) |
| 3 | `client` | 고객/외부 | `200` | `594` | **PASS** | [post_convert_client](./post_convert_client-2026-12-04T08-36-30-602Z.png) |
| 4 | `team` | 팀 내 동료 | `200` | `331` | **PASS** | [post_convert_team](./post_convert_team-2026-12-04T08-37-04-349Z.png) |

---

## 3. `target_audience`별 상세 테스트 결과

### 3-1. `boss` (상사/임원)

- **요청 본문**
  ```json
  {
    "text": "오늘 오후에 회의 자료 좀 보내줄 수 있어? 내일 아침까지 확인해야 해서 급해.",
    "target_audience": "boss"
  }
  ```
- **응답 상태**: `200 OK` (`date: Fri,04 Dec 2026 08:35:37 GMT`, `content-type: application/json`)
- **응답 본문**
  ```json
  {
    "converted_text": "오늘 오후에 회의 자료를 전달해 주실 수 있으신지 부탁드립니다. 내일 아침까지 확인이 필요하여 다소 급하여 양해 부탁드립니다.",
    "target_audience": "boss",
    "original_text": "오늘 오후에 회의 자료 좀 보내줄 수 있어? 내일 아침까지 확인해야 해서 급해."
  }
  ```
- **검증 소견**: 상사/임원 대상에 맞게 격식 있는 경어체와 양해 표현으로 간결하게 변환됨.
- **스크린샷**: ![boss 테스트 결과](./post_convert_boss-2026-12-04T08-35-49-996Z.png)

---

### 3-2. `colleague` (타팀 동료)

- **요청 본문**
  ```json
  {
    "text": "오늘 오후에 회의 자료 좀 보내줄 수 있어? 내일 아침까지 확인해야 해서 급해.",
    "target_audience": "colleague"
  }
  ```
- **응답 상태**: `200 OK` (`date: Fri,04 Dec 2026 08:36:06 GMT`, `content-type: application/json`)
- **응답 본문**
  ```json
  {
    "converted_text": "안녕하세요, OOO님.\n\n오늘 오후에 회의 자료 공유 가능하실지 문의드립니다. 내일 오전까지 내용을 미리 확인해야 해서 일정상 다소 급한 건이라, 가능하시면 오늘 중으로 전달해 주시면 큰 도움이 될 것 같습니다. \n\n업무에 참고가 필요하시거나 추가로 원하시는 사항이 있으면 편하게 말씀해 주세요. 협조해 주셔서 감사합니다.",
    "target_audience": "colleague",
    "original_text": "오늘 오후에 회의 자료 좀 보내줄 수 있어? 내일 아침까지 확인해야 해서 급해."
  }
  ```
- **검증 소견**: 타팀 동료와의 협업 맥락에 맞춰 인사말과 정중한 요청·협조 감사 문구로 변환됨.
- **스크린샷**: ![colleague 테스트 결과](./post_convert_colleague-2026-12-04T08-36-14-598Z.png)

---

### 3-3. `client` (고객/외부)

- **요청 본문**
  ```json
  {
    "text": "오늘 오후에 회의 자료 좀 보내줄 수 있어? 내일 아침까지 확인해야 해서 급해.",
    "target_audience": "client"
  }
  ```
- **응답 상태**: `200 OK` (`date: Fri,04 Dec 2026 08:36:21 GMT`, `content-type: application/json`)
- **응답 본문**
  ```json
  {
    "converted_text": "안녕하세요. \n\n오늘 오후 중으로 회의 자료를 전달해 주시면 감사하겠습니다. 내일 아침까지 내용을 확인해야 하는 상황이라 가급적 빠르게 보내주시면 큰 도움이 될 것 같습니다. \n\n바쁘시겠지만 급한 건이라 양해 부탁드리며, 원활한 진행을 위해 협조해 주시면 감사하겠습니다. 필요하시면 언제든지 말씀해 주세요.",
    "target_audience": "client",
    "original_text": "오늘 오후에 회의 자료 좀 보내줄 수 있어? 내일 아침까지 확인해야 해서 급해."
  }
  ```
- **검증 소견**: 외부/고객 대상에 맞게 정중한 양해, 신뢰감 있는 안내 및 완곡한 표현으로 변환됨.
- **스크린샷**: ![client 테스트 결과](./post_convert_client-2026-12-04T08-36-30-602Z.png)

---

### 3-4. `team` (팀 내 동료)

- **요청 본문**
  ```json
  {
    "text": "오늘 오후에 회의 자료 좀 보내줄 수 있어? 내일 아침까지 확인해야 해서 급해.",
    "target_audience": "team"
  }
  ```
- **응답 상태**: `200 OK` (`date: Fri,04 Dec 2026 08:36:39 GMT`, `content-type: application/json`)
- **응답 본문**
  ```json
  {
    "converted_text": "오늘 오후에 회의 자료 공유 부탁드립니다. 내일 아침까지 확인 및 검토가 필요하여 급한 건이니 빠른 전달 부탁드립니다.",
    "target_audience": "team",
    "original_text": "오늘 오후에 회의 자료 좀 보내줄 수 있어? 내일 아침까지 확인해야 해서 급해."
  }
  ```
- **검증 소견**: 팀 내 동료 대상에 맞게 불필요한 미사여구 없이 핵심 용건과 기한만 간결·실무적으로 변환됨.
- **스크린샷**: ![team 테스트 결과](./post_convert_team-2026-12-04T08-37-04-349Z.png)

---

## 4. 종합 결론

- **성공률**: 4 / 4 (100% PASS)
- **스키마 검증**: 모든 응답이 `ConvertResponse` 필드(`converted_text`, `target_audience`, `original_text`)를 누락 없이 반환함.
- **기능 검증**: 동일한 원문 입력에 대해 4가지 `target_audience`(`boss`, `colleague`, `client`, `team`)별 시스템 프롬프트 의도에 맞게 말투와 문장 길이가 명확히 구분되어 변환됨을 확인함.

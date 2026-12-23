# AI가 질문하기 화면 결정 사항

수강생이 완료한 단원의 문제를 풀고 바로 채점 결과와 해설을 확인하는 화면의 결정 기록.

| 항목 | 내용 |
| --- | --- |
| 대상 역할 | 수강생(`STUDENT`) |
| 코드 위치 | `src/domains/practice/` |
| 경로 | `/practice` (단원 선택), `/practice/sets/:setId` (문제 풀이) |
| 디자인 | Figma AI가 질문하기 시안 |
| 현재 상태 | 문제 풀이·채점 현황·해설·기준 문서 표시, 문제별 이의신청([결정 사항](../appeal/decisions.md)) |
| 최종 수정 | 2026-12-23 |

## 결정

| 결정 | 이유 |
| --- | --- |
| 한 번에 3문제, 객관식 | 시안의 서술형 표시 대신 선택지 4개 구성 기준. 서술형은 채점 기준표가 필요해 제외 |
| 미리 등록한 문제 사용 | 프로젝트 기간 안에 문제 품질 확보. AI 실시간 생성은 추후 적용 |
| 완료한 단원만 선택 가능 | 배우지 않은 내용의 출제 방지. 서버에서도 같은 조건 확인 |
| 정답·해설·기준 문서는 제출 후 표시 | 서버가 제출 전에는 정답을 보내지 않아 개발자 도구로도 확인 불가 |
| 풀이 번호를 주소에 포함 | 새로고침해도 답하지 않은 첫 문제부터 이어서 풀이 |
| 채점 결과는 서버 응답으로만 갱신 | 화면에서 정답을 계산하지 않아 DB 기록과 항상 일치 |
| 수강 강의는 `GET /api/enrollments/me`로 조회 | 환경 변수의 강의 ID 대신 실제 수강 기록 사용 |

## 사용 API

| 동작 | API |
| --- | --- |
| 단원 목록·완료 여부 | `GET /api/enrollments/me`, `GET /api/courses/{course_id}/chapters`, `GET /api/courses/{course_id}/progress` |
| 풀이 시작·이어서 풀기 | `POST /api/practice-sets` |
| 풀이 조회 | `GET /api/practice-sets/{set_id}` |
| 답 제출 | `POST /api/practice-sets/{set_id}/answers` |

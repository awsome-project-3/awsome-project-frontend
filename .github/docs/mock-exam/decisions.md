# 모의시험·비전 관제 화면 결정 사항

수강생이 카메라 자리 확인을 거쳐 모의시험을 풀고 결과를 보는 화면과, 관리자가 응시자 자리 상태를 보는 관제 화면의 구조와 결정 기록. API 계약과 서버 판정 규칙은 백엔드 `.github/docs/exam/decisions.md`가 기준이다.

| 항목 | 내용 |
| --- | --- |
| 대상 역할 | 수강생(`STUDENT`), 관리자(`ADMIN`, 관제 화면만) |
| 코드 위치 | `src/domains/mock-exam/`, `src/domains/admin/yolo/` |
| 경로 | `/exams`(목록), `/exams/:examId/start`(시작 전 확인), `/exam-sessions/:sessionId`(응시), `/exam-sessions/:sessionId/result`(결과), `/admin/yolo`(관제) |
| 모델 파일 | `public/models/yolov8n_int8_320.onnx`(3.55MB). 이름 `yolov8n-int8-v1`은 백엔드 `vision_model_versions.name`과 같아야 한다 |
| 최종 수정 | 2026-12-22 |

## 1. 폴더 구조

```text
src/domains/mock-exam/
├── ExamListPage.tsx        # 수강 강의의 시험, 이어서 응시, 최근 결과
├── ExamStartPage.tsx       # 카메라 안내, 미리보기, 자리 확인 후 시작
├── ExamSessionPage.tsx     # 문항·답안 저장·타이머·자동 제출·Heartbeat
├── ExamResultPage.tsx      # 점수, 합격 여부, 문항별 정답·해설
├── api.ts · types.ts · format.ts · mockExam.module.css
└── yolo/
    ├── seatDetector.ts       # onnxruntime-web 추론(전처리·person 점수)
    ├── ExamYoloProvider.tsx # 카메라·추론 루프. 시작 전 확인과 응시 화면을 감싸는 라우트 요소
    ├── yoloContext.ts      # useExamYolo()
    ├── useYoloReporter.ts  # Heartbeat(10초)·상태 이벤트(변경 즉시) 전송
    ├── CameraPreview.tsx · labels.ts
src/domains/admin/yolo/
├── YoloPage.tsx          # 과목 탭·응시자 카드, 과목별 집계, 모델 현황, 이벤트 목록
├── useYoloBoard.ts       # 5초 폴링
└── api.ts · types.ts · yolo.module.css
```

## 2. 카메라와 추론

- 시작 전 확인(`/exams/:examId/start`)과 응시 화면(`/exam-sessions/:sessionId`)은 `ExamYoloProvider` 라우트 아래에 둔다. 두 화면 사이를 이동해도 카메라와 모델을 다시 열지 않고, 결과 화면으로 나가면 카메라를 끈다.
- 영상은 브라우저 안에서만 분석한다. 서버에는 자리·장치 상태와 FPS, 신뢰도, 마지막 추론 시각만 보낸다.
- `onnxruntime-web/wasm`을 시험 화면에서만 동적으로 불러온다. 멀티 스레드는 `crossOriginIsolated` 헤더가 필요해 단일 스레드로 둔다. wasm 파일은 Vite `?url` import로 번들에 포함한다.
- 전처리·판정은 백엔드 측정 스크립트(`tools/yolo/yolo_common.py`)와 같다: 320×320 letterbox(회색 114), RGB, 0~1, person 점수 0.5 이상이면 착석.
- 5 FPS로 추론하고 같은 판정이 3프레임 이어져야 상태를 바꾼다. 한두 프레임 흔들림으로 상태 이벤트가 쏟아지지 않게 하기 위함이다.
- 시험 시작 버튼은 카메라가 켜지고 자리가 `SEATED`로 확인되어야 열린다. 서버도 카메라 꺼짐·확인 불가를 `409 EXAM_CAMERA_REQUIRED`로 거부한다.
- 응시 중 카메라가 꺼지면 경고와 "카메라 다시 켜기" 버튼을 보여 주고, 서버에는 `CAMERA_ERROR`로 보고한다. 시험은 계속 풀 수 있다(자동 감점 없음).

## 3. 응시 화면

- 남은 시간은 서버 시각(`server_time`) 기준으로 센다. 응시 PC 시계가 틀려도 같다.
- 답을 고르면 바로 저장한다(`PATCH /answers`). 같은 문항의 저장 요청은 순서대로 보내 늦게 도착한 이전 답이 새 답을 덮지 않게 한다. 실패하면 문항 번호를 안내해 다시 고르게 한다.
- 복수 선택 문항은 `select_count`만큼만 고를 수 있다.
- 시간이 끝나면 자동으로 제출한다. 서버가 `TIMED_OUT`으로 채점한다.
- 새로고침하면 서버(Redis)에 저장된 답을 복원하고 카메라를 다시 켠다.

## 4. 관리자 관제 화면

- 5초마다 상태판과 이벤트 목록을 다시 조회한다. 실패하면 마지막 값을 유지하고 오류를 표시한다.
- 상태 색: 응시 중 파랑, 자리 비움(10초 이상) 빨강, 카메라 오류·추론 장애·연결 끊김 회색. 색과 함께 상태 텍스트를 항상 표시한다. 응시 중이어도 자리 비움이 감지되면 "자리 비움 감지 n초"를 함께 보여 준다. 판정 기준은 백엔드 `exam/decisions.md` 2.2절.
- "마지막 수신 n초 전"은 응답의 `server_time` 기준으로 계산한다.
- 응시자 카드를 누르면 이벤트 목록을 그 세션으로 거른다.
- 화면 구성: 과목 탭(과목별 응시자 카드) · 과목별 집계(응시 중·자리 비움·확인 필요 막대) · 엣지 모델 현황 · 상태 변경 이벤트.
- 상태 변경 이벤트의 "이전 → 이후"는 받은 최근 50건 안에서 같은 세션의 바로 앞 이벤트로 만든다. 50건 밖이면 이후 상태만 보여 준다.
- 엣지 모델 현황은 응시 PC가 보낸 Heartbeat 값(모델 버전, FPS, 신뢰도)의 버전별 평균이다. 추론 지연·정밀도·재현율 벤치마크는 모델 선정 때 한 번 측정한 값이라 관제 화면에 두지 않는다(결과는 백엔드 `yolo/decisions.md`).
- 시안의 알림 안내(자리 비움 비율 → n8n·Slack)와 이력 보관 기간은 넣지 않았다. 백엔드 `exam/decisions.md` 2.2절이 알람을 두지 않기로 했고, 보관 기간은 미확정(2.3절)이다.
- 알람은 두지 않는다.

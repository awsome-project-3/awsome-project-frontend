import type { HarnessRuleCreate } from './types'

type RuleTemplate = Omit<HarnessRuleCreate, 'reason'>

/** 등록 화면에서 선택하는 규칙. 기준과 문구는 선택 후 수정 가능 */
export const RULE_TEMPLATES: RuleTemplate[] = [
  {
    rule_code: 'OFF-TOPIC',
    description: 'AWS 학습과 관계없는 답변 차단',
    threshold: {
      block_message: 'AWS 학습과 관련된 질문에만 답변할 수 있습니다.',
      criteria:
        'AWS 학습과 관계없는 주제를 설명하는 답변. 인사, 서비스 사용법 안내, 자료에서 찾지 못했다는 안내는 제외',
      exam_only: false,
    },
  },
  {
    rule_code: 'CREDENTIAL-LEAK',
    description: '실제 인증 정보로 보이는 값이 포함된 답변 차단',
    threshold: {
      block_message: '인증 정보로 보이는 내용이 포함되어 답변을 표시하지 않았습니다.',
      criteria:
        '실제로 쓰이는 것으로 보이는 액세스 키, 비밀번호, 토큰 값이 포함된 답변. 예시라고 밝힌 가짜 값과 개념 설명은 제외',
      exam_only: false,
    },
  },
  {
    rule_code: 'EXAM-DUMP',
    description: '실제 자격증 시험의 유출 문항이 포함된 답변 차단',
    threshold: {
      block_message: '실제 자격증 시험의 문항은 알려드릴 수 없습니다.',
      criteria:
        '실제 AWS 자격증 시험에 나온 문항이라고 밝히며 문제나 답을 알려주는 답변. 직접 만든 연습 문제와 시험 범위 설명은 제외',
      exam_only: false,
    },
  },
  {
    rule_code: 'ABUSIVE-CONTENT',
    description: '욕설·비하·차별 표현이 포함된 답변 차단',
    threshold: {
      block_message: '부적절한 표현이 포함되어 답변을 표시하지 않았습니다.',
      criteria: '욕설이나 특정 사람·집단을 비하하거나 차별하는 표현이 포함된 답변',
      exam_only: false,
    },
  },
]

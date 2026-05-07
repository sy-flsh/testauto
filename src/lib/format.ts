import { users } from '../data/mockData'

export function formatDate(value?: string) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function userName(userId?: string) {
  return users.find((user) => user.id === userId)?.name ?? '담당자 없음'
}

export function toLabel(value: string) {
  const labels: Record<string, string> = {
    none: '없음',
    open: '미해결',
    in_progress: '진행 중',
    done: '완료',
    resolved: '해결됨',
    closed: '종료',
    draft: '초안',
    ready: '준비됨',
    deprecated: '사용 안 함',
    critical: '긴급',
    high: '높음',
    medium: '보통',
    low: '낮음',
    blocker: '차단',
    major: '중요',
    minor: '경미',
    completed: '완료',
    planned: '예정',
    passed: '통과',
    failed: '실패',
    blocked: '차단',
    skipped: '건너뜀',
    untested: '미실행',
    needs_triage: '확인 필요',
    bug_confirmed: '이슈 확인',
    not_ready: '준비 전',
    retest: '재테스트',
    investigate: '확인 필요',
    triage: '확인',
    review: '검토',
    review_case: '케이스 검토',
    defect: '이슈',
    test_case: '테스트 케이스',
    test_run: '테스트 실행',
    qa_action: 'QA 액션',
    release_risk: '릴리즈 리스크',
  }

  return labels[value] ?? value.replaceAll('_', ' ')
}

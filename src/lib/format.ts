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
  return users.find((user) => user.id === userId)?.name ?? 'Unassigned'
}

export function toLabel(value: string) {
  return value.replaceAll('_', ' ')
}

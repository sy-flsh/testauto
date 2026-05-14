import { useMemo, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Input } from '../../../components/ui/Input'
import { useTestCaseStore } from '../../test-cases/store'
import type { TestCase } from '../../test-cases/types'
import { toLabel } from '../../../lib/format'

type DefectTestCasePickerProps = {
  projectId?: string
  selectedIds: string[]
  onChange: (nextIds: string[]) => void
  className?: string
  compact?: boolean
}

function sortByTitle(items: TestCase[]) {
  return [...items].sort((a, b) => a.title.localeCompare(b.title))
}

function matchesQuery(testCase: TestCase, query: string) {
  if (!query) return true
  const normalized = query.toLowerCase()
  const haystack = [
    testCase.title,
    testCase.description,
    testCase.preconditions,
    testCase.tags.join(' '),
    toLabel(testCase.status),
    toLabel(testCase.priority),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(normalized)
}

export function DefectTestCasePicker({
  projectId,
  selectedIds,
  onChange,
  className,
  compact = false,
}: DefectTestCasePickerProps) {
  const testCases = useTestCaseStore((state) => state.testCases)
  const [query, setQuery] = useState('')

  const availableCases = useMemo(() => {
    if (!projectId) return []
    return sortByTitle(
      testCases.filter(
        (testCase) =>
          testCase.projectId === projectId &&
          testCase.source === 'api' &&
          matchesQuery(testCase, query.trim()),
      ),
    )
  }, [projectId, query, testCases])

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds])
  const selectedCount = selectedIds.length
  const empty = !availableCases.length

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-900">연결할 테스트 케이스</p>
          <p className="mt-1 text-xs text-slate-500">연결된 테스트 케이스 {selectedCount}개</p>
        </div>
        <Badge tone={selectedCount > 0 ? 'blue' : 'gray'}>
          {selectedCount > 0 ? `${selectedCount}개 선택` : '선택 없음'}
        </Badge>
      </div>

      <div className="mt-3">
        <Input
          placeholder="테스트 케이스 검색"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {empty ? (
        <div className="mt-3 rounded-md border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-sm text-slate-500">
          연결 가능한 테스트 케이스가 없습니다.
        </div>
      ) : (
        <div
          className={`mt-3 space-y-2 overflow-y-auto rounded-md border border-slate-200/80 bg-white ${
            compact ? 'max-h-64' : 'max-h-72'
          } p-2`}
        >
          {availableCases.map((testCase) => {
            const checked = selectedSet.has(testCase.id)
            return (
              <label
                key={testCase.id}
                className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2 transition ${
                  checked
                    ? 'border-sky-200 bg-sky-50/70'
                    : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const next = new Set(selectedIds)
                    if (next.has(testCase.id)) {
                      next.delete(testCase.id)
                    } else {
                      next.add(testCase.id)
                    }
                    onChange(Array.from(next))
                  }}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-200"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-slate-950">{testCase.title}</p>
                    <Badge tone="blue" className="h-5 text-[10px]">
                      API
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <Badge tone="gray">{toLabel(testCase.status)}</Badge>
                    <Badge tone="amber">{toLabel(testCase.priority)}</Badge>
                    {testCase.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} tone="violet">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </label>
            )
          })}
        </div>
      )}
    </div>
  )
}

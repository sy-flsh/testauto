import { Navigate, useParams } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { useTestCaseStore } from '../features/test-cases/store'
import type { TestResultStatus } from '../features/test-runs/types'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'

export function TestRunDetailPage() {
  const { runId } = useParams()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testRuns = useDataStore((state) => state.testRuns)
  const testRunResults = useDataStore((state) => state.testRunResults)
  const createTestRunResult = useDataStore((state) => state.createTestRunResult)
  const testCases = useTestCaseStore((state) => state.testCases)
  const [isAddingResult, setIsAddingResult] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState('')
  const [resultStatus, setResultStatus] = useState<TestResultStatus>('passed')
  const [note, setNote] = useState('')
  const run = testRuns.find((item) => item.id === runId)
  const projectCases = testCases.filter((testCase) => testCase.projectId === run?.projectId)
  const results = testRunResults.filter((result) => result.testRunId === run?.id)
  const defaultCaseId = selectedCaseId || projectCases[0]?.id
  const existingResultCaseIds = useMemo(
    () => new Set(results.map((result) => result.testCaseId)),
    [results],
  )

  if (!run) {
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/test-runs`} replace />
  }

  return (
    <section>
      <PageHeader
        title={run.name}
        description={`담당 ${userName(run.createdBy)} · 시작 ${formatDate(run.startedAt)}`}
        actions={
          <Button variant="primary" onClick={() => setIsAddingResult(true)}>
            결과 추가
          </Button>
        }
      />
      {isAddingResult ? (
        <div className="workspace-panel mb-4 p-4">
          <div className="grid gap-3 lg:grid-cols-[1.2fr_160px_1fr_auto]">
            <Select
              value={defaultCaseId}
              onChange={(event) => setSelectedCaseId(event.target.value)}
            >
              {projectCases.map((testCase) => (
                <option key={testCase.id} value={testCase.id}>
                  {existingResultCaseIds.has(testCase.id) ? '기존 결과 있음 · ' : ''}
                  {testCase.title}
                </option>
              ))}
            </Select>
            <Select
              value={resultStatus}
              onChange={(event) => setResultStatus(event.target.value as TestResultStatus)}
            >
              <option value="passed">통과</option>
              <option value="failed">실패</option>
              <option value="blocked">차단</option>
              <option value="untested">미실행</option>
            </Select>
            <Input
              placeholder="메모"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setIsAddingResult(false)
                  setSelectedCaseId('')
                  setResultStatus('passed')
                  setNote('')
                }}
              >
                취소
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  if (!defaultCaseId) return
                  createTestRunResult({
                    id: `rr-${Date.now()}`,
                    testRunId: run.id,
                    testCaseId: defaultCaseId,
                    result: resultStatus,
                    executedBy: 'u-1',
                    executedAt: new Date().toISOString(),
                    note: note.trim() || undefined,
                    triageStatus: resultStatus === 'failed' ? 'needs_triage' : 'none',
                    defectIds: [],
                  })
                  setIsAddingResult(false)
                  setSelectedCaseId('')
                  setResultStatus('passed')
                  setNote('')
                }}
                disabled={!defaultCaseId}
              >
                저장
              </Button>
            </div>
          </div>
          {!projectCases.length ? (
            <p className="mt-3 text-sm text-slate-500">추가할 테스트 케이스가 없습니다.</p>
          ) : null}
        </div>
      ) : null}
      <div className="workspace-panel overflow-hidden">
        <table className="workspace-table">
          <thead>
            <tr>
              <th>테스트 케이스</th>
              <th>결과</th>
              <th>실행자</th>
              <th>실행일</th>
              <th>메모</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => {
              const testCase = testCases.find((item) => item.id === result.testCaseId)
              return (
                <tr key={result.id}>
                  <td className="font-medium text-slate-950">
                    {testCase?.title ?? '삭제된 테스트 케이스'}
                  </td>
                  <td>
                    <Badge tone={result.result === 'passed' ? 'green' : result.result === 'failed' ? 'red' : 'amber'}>
                      {toLabel(result.result)}
                    </Badge>
                  </td>
                  <td className="text-slate-600">{userName(result.executedBy)}</td>
                  <td className="text-slate-500">{formatDate(result.executedAt)}</td>
                  <td className="text-slate-600">{result.note ?? '-'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

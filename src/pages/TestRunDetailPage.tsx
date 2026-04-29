import { Navigate, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { testRunResults, testRuns } from '../data/mockData'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'

export function TestRunDetailPage() {
  const { runId } = useParams()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCases = useTestCaseStore((state) => state.testCases)
  const run = testRuns.find((item) => item.id === runId)

  if (!run) {
    return <Navigate to={`/w/${workspace.id}/projects/${project?.id}/test-runs`} replace />
  }

  const results = testRunResults.filter((result) => result.testRunId === run.id)

  return (
    <section>
      <PageHeader
        title={run.name}
        description={`Owner ${userName(run.createdBy)} · Started ${formatDate(run.startedAt)}`}
        actions={<Button variant="primary">Add result</Button>}
      />
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Test case</th>
              <th className="px-4 py-3">Result</th>
              <th className="px-4 py-3">Executed by</th>
              <th className="px-4 py-3">Executed at</th>
              <th className="px-4 py-3">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {results.map((result) => {
              const testCase = testCases.find((item) => item.id === result.testCaseId)
              return (
                <tr key={result.id}>
                  <td className="px-4 py-3 font-medium text-slate-950">
                    {testCase?.title ?? 'Deleted test case'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={result.result === 'passed' ? 'green' : result.result === 'failed' ? 'red' : 'amber'}>
                      {toLabel(result.result)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{userName(result.executedBy)}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(result.executedAt)}</td>
                  <td className="px-4 py-3 text-slate-600">{result.note ?? '-'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

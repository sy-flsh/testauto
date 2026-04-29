import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { testRunResults, testRuns } from '../data/mockData'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'

export function TestRunsPage() {
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const rows = testRuns.filter((run) => run.projectId === project?.id)

  return (
    <section>
      <PageHeader
        title="Test runs"
        description="릴리즈, 스프린트, 회귀 테스트 단위 실행 기록을 관리합니다."
        actions={
          <Button variant="primary">
            <Plus size={16} />
            New run
          </Button>
        }
      />
      <div className="grid gap-3">
        {rows.map((run) => {
          const results = testRunResults.filter((result) => result.testRunId === run.id)
          return (
            <Link
              key={run.id}
              to={`/w/${workspace.id}/projects/${project?.id}/test-runs/${run.id}`}
              className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-semibold text-slate-950">{run.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Owner {userName(run.createdBy)} · Started {formatDate(run.startedAt)}
                  </p>
                </div>
                <Badge tone={run.status === 'completed' ? 'green' : run.status === 'in_progress' ? 'blue' : 'gray'}>
                  {toLabel(run.status)}
                </Badge>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2 text-center text-sm">
                {['passed', 'failed', 'blocked', 'untested'].map((status) => (
                  <div key={status} className="rounded-md bg-slate-50 p-3">
                    <p className="font-semibold text-slate-950">
                      {results.filter((result) => result.result === status).length}
                    </p>
                    <p className="mt-1 text-xs capitalize text-slate-500">{status}</p>
                  </div>
                ))}
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

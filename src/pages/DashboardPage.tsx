import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { Badge } from '../components/ui/Badge'
import { defects, testRuns } from '../data/mockData'
import { getWorkspaceMetrics } from '../features/dashboard/metrics'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel } from '../lib/format'

const colors = ['#059669', '#e11d48', '#d97706', '#64748b']

export function DashboardPage() {
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCases = useTestCaseStore((state) => state.testCases)
  const metrics = getWorkspaceMetrics(workspace.id, testCases, project?.id)
  const recentCases = testCases
    .filter((item) => item.projectId === project?.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3)
  const recentDefects = defects.filter((item) => item.projectId === project?.id).slice(0, 3)

  return (
    <section>
      <PageHeader
        title={project ? `${project.name} dashboard` : `${workspace.name} dashboard`}
        description="전체 테스트 지표와 추세를 확인합니다. 오늘 처리할 액션은 Command Center에서 관리합니다."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Test cases" value={metrics.testCases} hint="현재 프로젝트 기준" />
        <StatCard label="Test runs" value={metrics.testRuns} hint="계획/진행/완료 포함" />
        <StatCard label="Open defects" value={metrics.defects} hint="연결된 결함 수" />
        <StatCard label="Pass rate" value={`${metrics.passRate}%`} hint="최근 실행 결과 기준" />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-base font-semibold text-slate-950">Execution results</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={metrics.resultsByStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>
                  {metrics.resultsByStatus.map((entry, index) => (
                    <Cell key={entry.name} fill={colors[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {metrics.resultsByStatus.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2 text-sm text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index] }} />
                {toLabel(item.name)}: {item.value}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-base font-semibold text-slate-950">Recent activity</h2>
          <div className="mt-4 space-y-3">
            {recentCases.map((testCase) => (
              <div key={testCase.id} className="rounded-md border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-slate-900">{testCase.title}</p>
                  <Badge tone={testCase.status === 'ready' ? 'green' : 'amber'}>
                    {testCase.status}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Updated {formatDate(testCase.updatedAt)}
                </p>
              </div>
            ))}
            {recentDefects.map((defect) => (
              <div key={defect.id} className="rounded-md border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-slate-900">{defect.title}</p>
                  <Badge tone="red">{defect.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Created {formatDate(defect.createdAt)}
                </p>
              </div>
            ))}
            {!recentCases.length && !recentDefects.length ? (
              <p className="text-sm text-slate-500">최근 활동이 없습니다.</p>
            ) : null}
          </div>
        </div>
      </div>
      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-base font-semibold text-slate-950">Runs</h2>
        <div className="mt-3 divide-y divide-slate-100">
          {testRuns
            .filter((run) => run.projectId === project?.id)
            .map((run) => (
              <div key={run.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-slate-900">{run.name}</p>
                  <p className="text-sm text-slate-500">Started {formatDate(run.startedAt)}</p>
                </div>
                <Badge tone={run.status === 'completed' ? 'green' : run.status === 'in_progress' ? 'blue' : 'gray'}>
                  {toLabel(run.status)}
                </Badge>
              </div>
            ))}
        </div>
      </div>
    </section>
  )
}

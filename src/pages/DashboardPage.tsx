import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { Badge } from '../components/ui/Badge'
import { useDataStore } from '../app/dataStore'
import { getWorkspaceMetrics } from '../features/dashboard/metrics'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel } from '../lib/format'

const colors = ['#059669', '#e11d48', '#d97706', '#0ea5e9', '#64748b']

export function DashboardPage() {
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const projects = useDataStore((state) => state.projects)
  const testRuns = useDataStore((state) => state.testRuns)
  const testRunResults = useDataStore((state) => state.testRunResults)
  const defects = useDataStore((state) => state.defects)
  const testCases = useTestCaseStore((state) => state.testCases)
  const metrics = getWorkspaceMetrics(
    workspace.id,
    testCases,
    projects,
    testRuns,
    testRunResults,
    defects,
    project?.id,
  )
  const recentCases = testCases
    .filter((item) => item.projectId === project?.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3)
  const recentDefects = defects.filter((item) => item.projectId === project?.id).slice(0, 3)

  return (
    <section>
      <PageHeader
        title={project ? `${project.name} QA 현황` : `${workspace.name} 대시보드`}
        description="전체 테스트 지표와 흐름을 확인합니다. 오늘 처리할 액션은 QA 운영 보드에서 관리합니다."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="테스트 케이스" value={metrics.testCases} hint="현재 프로젝트 기준" />
        <StatCard label="테스트 실행" value={metrics.testRuns} hint="계획/진행/완료 포함" />
        <StatCard label="미해결 이슈" value={metrics.defects} hint="연결된 이슈 수" />
        <StatCard label="통과율" value={`${metrics.passRate}%`} hint="최근 실행 결과 기준" />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="workspace-panel p-4">
          <h2 className="text-base font-semibold text-slate-950">실행 결과</h2>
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
        <div className="workspace-panel p-4">
          <h2 className="text-base font-semibold text-slate-950">최근 활동</h2>
          <div className="mt-4 space-y-3">
            {recentCases.map((testCase) => (
              <div key={testCase.id} className="workspace-panel-muted p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-slate-900">{testCase.title}</p>
                  <Badge tone={testCase.status === 'ready' ? 'green' : 'amber'}>
                    {toLabel(testCase.status)}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  수정 {formatDate(testCase.updatedAt)}
                </p>
              </div>
            ))}
            {recentDefects.map((defect) => (
              <div key={defect.id} className="workspace-panel-muted p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-slate-900">{defect.title}</p>
                  <Badge tone="red">{toLabel(defect.status)}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  생성 {formatDate(defect.createdAt)}
                </p>
              </div>
            ))}
            {!recentCases.length && !recentDefects.length ? (
              <p className="text-sm text-slate-500">최근 활동이 없습니다.</p>
            ) : null}
          </div>
        </div>
      </div>
      <div className="workspace-panel mt-4 p-4">
        <h2 className="text-base font-semibold text-slate-950">실행 목록</h2>
        <div className="mt-3 divide-y divide-slate-100">
          {testRuns
            .filter((run) => run.projectId === project?.id)
            .map((run) => (
              <div key={run.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-slate-900">{run.name}</p>
                  <p className="text-sm text-slate-500">시작 {formatDate(run.startedAt)}</p>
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

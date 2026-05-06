import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  RotateCcw,
  ShieldAlert,
  UserRound,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { getCommandCenterData } from '../features/command-center/metrics'
import type { QualityAction } from '../features/command-center/types'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'

function actionTone(action: QualityAction) {
  if (action.priority === 'critical') return 'red'
  if (action.priority === 'high') return 'amber'
  if (action.status === 'in_progress') return 'blue'
  return 'gray'
}

function sourceHref(action: QualityAction, workspaceId: string) {
  if (action.sourceType === 'defect') {
    return `/w/${workspaceId}/projects/${action.projectId}/defects/${action.sourceId}`
  }
  if (action.sourceType === 'test_case') {
    return `/w/${workspaceId}/projects/${action.projectId}/test-cases/${action.sourceId}`
  }
  return `/w/${workspaceId}/projects/${action.projectId}/test-runs`
}

export function CommandCenterPage() {
  const navigate = useNavigate()
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const projects = useDataStore((state) => state.projects)
  const testRuns = useDataStore((state) => state.testRuns)
  const testRunResults = useDataStore((state) => state.testRunResults)
  const defects = useDataStore((state) => state.defects)
  const testCases = useTestCaseStore((state) => state.testCases)
  const data = getCommandCenterData(
    workspace.id,
    testCases,
    projects,
    testRuns,
    testRunResults,
    defects,
    project?.id,
  )

  return (
    <section>
      <PageHeader
        title="QA 운영 보드"
        description="오늘 처리해야 할 QA 액션, 차단 항목, 재테스트, 릴리즈 리스크를 한 곳에서 봅니다."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              const nextAction = data.activeActions[0]
              if (!nextAction) return
              navigate(sourceHref(nextAction, workspace.id))
            }}
            disabled={!data.activeActions.length}
          >
            <CheckCircle2 size={16} />
            작업 검토
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="미처리 액션" value={data.counts.openActions} hint="오늘 처리할 QA 액션" />
        <StatCard label="확인 필요" value={data.counts.needsTriage} hint="원인 판정 대기" />
        <StatCard label="차단 항목" value={data.counts.blocked} hint="실행이 멈춘 케이스" />
        <StatCard label="릴리즈 리스크" value={data.counts.releaseBlocking} hint="출시 차단 가능성" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="workspace-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-3">
            <div>
              <h2 className="font-semibold text-slate-950">오늘의 액션 큐</h2>
              <p className="text-sm text-slate-500">우선순위와 마감 기준으로 정렬된 QA 액션</p>
            </div>
            <Badge tone="blue">{data.activeActions.length}개 진행 중</Badge>
          </div>
          <div className="divide-y divide-slate-100">
            {data.activeActions.map((action) => (
              <Link
                key={action.id}
                to={sourceHref(action, workspace.id)}
                className="block p-4 transition hover:bg-slate-50/80"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={actionTone(action)}>{toLabel(action.type)}</Badge>
                      <Badge tone={action.status === 'in_progress' ? 'blue' : 'gray'}>
                        {toLabel(action.status)}
                      </Badge>
                    </div>
                    <h3 className="mt-2 font-semibold text-slate-950">{action.title}</h3>
                    {action.description ? (
                      <p className="mt-1 text-sm text-slate-500">{action.description}</p>
                    ) : null}
                    <p className="mt-3 text-xs text-slate-500">
                      담당 {userName(action.assignee)} · 기한 {formatDate(action.dueAt)}
                    </p>
                  </div>
                  <ArrowRight className="shrink-0 text-slate-300" size={18} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="workspace-panel p-4">
          <div className="flex items-center gap-2">
            <UserRound size={18} className="text-slate-500" />
            <h2 className="font-semibold text-slate-950">담당자별 부하</h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.actionSummaryByUser.map((item) => (
              <div key={item.user.id} className="workspace-panel-muted p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">
                      {item.user.avatarLabel}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.user.name}</p>
                      <p className="text-xs text-slate-500">진행 중 {item.inProgress}개</p>
                    </div>
                  </div>
                  <Badge tone={item.critical ? 'red' : item.high ? 'amber' : 'gray'}>
                    {item.total}개 액션
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="workspace-panel p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-600" />
            <h2 className="font-semibold text-slate-950">실패 또는 차단</h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.failedOrBlockedResults.map(({ result, run, testCase }) => (
              <div key={result.id} className="workspace-panel-muted p-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={result.result === 'failed' ? 'red' : 'amber'}>
                    {result.result}
                  </Badge>
                  <Badge tone={result.triageStatus === 'needs_triage' ? 'amber' : 'blue'}>
                    {toLabel(result.triageStatus ?? 'none')}
                  </Badge>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {testCase?.title ?? '삭제된 테스트 케이스'}
                </p>
                <p className="mt-1 text-xs text-slate-500">{run?.name}</p>
                {result.blockedReason ? (
                  <p className="mt-2 rounded-md bg-amber-50 p-2 text-xs text-amber-800">
                    {result.blockedReason}
                  </p>
                ) : null}
              </div>
            ))}
            {!data.failedOrBlockedResults.length ? (
              <p className="text-sm text-slate-500">실패 또는 차단된 실행 결과가 없습니다.</p>
            ) : null}
          </div>
        </div>

        <div className="workspace-panel p-4">
          <div className="flex items-center gap-2">
            <RotateCcw size={18} className="text-blue-600" />
            <h2 className="font-semibold text-slate-950">재테스트 대기</h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.retestDefects.map((defect) => (
              <Link
                key={defect.id}
                to={`/w/${workspace.id}/projects/${defect.projectId}/defects/${defect.id}`}
                className="block rounded-md border border-slate-200 bg-slate-50/60 p-3 transition hover:border-slate-300 hover:bg-white"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={defect.retestStatus === 'failed' ? 'red' : 'blue'}>
                    {toLabel(defect.retestStatus)}
                  </Badge>
                  <span className="text-xs text-slate-500">{userName(defect.assignee)}</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-950">{defect.title}</p>
              </Link>
            ))}
            {!data.retestDefects.length ? (
              <p className="text-sm text-slate-500">재테스트 대기 항목이 없습니다.</p>
            ) : null}
          </div>
        </div>

        <div className="workspace-panel p-4">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="text-rose-600" />
            <h2 className="font-semibold text-slate-950">릴리즈 리스크</h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.releaseRisks.map(({ defect, linkedCases }) => (
              <Link
                key={defect.id}
                to={`/w/${workspace.id}/projects/${defect.projectId}/defects/${defect.id}`}
                className="block rounded-md border border-rose-200 bg-rose-50 p-3 transition hover:bg-rose-100"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="red">차단</Badge>
                  <Badge tone="amber">{toLabel(defect.severity)}</Badge>
                </div>
                <p className="mt-2 text-sm font-semibold text-rose-950">{defect.title}</p>
                <p className="mt-1 text-xs text-rose-700">
                  연결된 케이스 {linkedCases.length}개 · 재테스트 {toLabel(defect.retestStatus)}
                </p>
              </Link>
            ))}
            {!data.releaseRisks.length ? (
              <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3">
                <div className="flex items-center gap-2 text-emerald-700">
                  <Clock3 size={15} />
                  <p className="text-sm font-semibold">릴리즈 차단 리스크 없음</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

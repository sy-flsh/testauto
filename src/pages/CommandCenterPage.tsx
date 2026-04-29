import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  RotateCcw,
  ShieldAlert,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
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
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const testCases = useTestCaseStore((state) => state.testCases)
  const data = getCommandCenterData(workspace.id, testCases, project?.id)

  return (
    <section>
      <PageHeader
        title="Command Center"
        description="오늘 처리해야 할 QA 액션, 차단 항목, 재테스트, 릴리즈 리스크를 한 곳에서 봅니다."
        actions={
          <Button variant="primary">
            <CheckCircle2 size={16} />
            Review queue
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open actions" value={data.counts.openActions} hint="오늘 처리할 QA 작업" />
        <StatCard label="Needs triage" value={data.counts.needsTriage} hint="원인 판정 대기" />
        <StatCard label="Blocked tests" value={data.counts.blocked} hint="실행이 멈춘 케이스" />
        <StatCard label="Release risks" value={data.counts.releaseBlocking} hint="출시 차단 가능성" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="font-semibold text-slate-950">Today queue</h2>
              <p className="text-sm text-slate-500">우선순위와 마감 기준으로 정렬된 QA 액션</p>
            </div>
            <Badge tone="blue">{data.activeActions.length} active</Badge>
          </div>
          <div className="divide-y divide-slate-100">
            {data.activeActions.map((action) => (
              <Link
                key={action.id}
                to={sourceHref(action, workspace.id)}
                className="block p-4 transition hover:bg-slate-50"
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
                      Owner {userName(action.assignee)} · Due {formatDate(action.dueAt)}
                    </p>
                  </div>
                  <ArrowRight className="shrink-0 text-slate-300" size={18} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <UserRound size={18} className="text-slate-500" />
            <h2 className="font-semibold text-slate-950">Owner load</h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.actionSummaryByUser.map((item) => (
              <div key={item.user.id} className="rounded-md border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">
                      {item.user.avatarLabel}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.user.name}</p>
                      <p className="text-xs text-slate-500">{item.inProgress} in progress</p>
                    </div>
                  </div>
                  <Badge tone={item.critical ? 'red' : item.high ? 'amber' : 'gray'}>
                    {item.total} actions
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-600" />
            <h2 className="font-semibold text-slate-950">Failed or blocked</h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.failedOrBlockedResults.map(({ result, run, testCase }) => (
              <div key={result.id} className="rounded-md border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={result.result === 'failed' ? 'red' : 'amber'}>
                    {result.result}
                  </Badge>
                  <Badge tone={result.triageStatus === 'needs_triage' ? 'amber' : 'blue'}>
                    {toLabel(result.triageStatus ?? 'none')}
                  </Badge>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-950">
                  {testCase?.title ?? 'Deleted test case'}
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

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <RotateCcw size={18} className="text-blue-600" />
            <h2 className="font-semibold text-slate-950">Ready to retest</h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.retestDefects.map((defect) => (
              <Link
                key={defect.id}
                to={`/w/${workspace.id}/projects/${defect.projectId}/defects/${defect.id}`}
                className="block rounded-md border border-slate-200 p-3 hover:bg-slate-50"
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
              <p className="text-sm text-slate-500">재테스트 준비된 결함이 없습니다.</p>
            ) : null}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="text-rose-600" />
            <h2 className="font-semibold text-slate-950">Release risk</h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.releaseRisks.map(({ defect, linkedCases }) => (
              <Link
                key={defect.id}
                to={`/w/${workspace.id}/projects/${defect.projectId}/defects/${defect.id}`}
                className="block rounded-md border border-rose-200 bg-rose-50 p-3 hover:bg-rose-100"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="red">blocking</Badge>
                  <Badge tone="amber">{defect.severity}</Badge>
                </div>
                <p className="mt-2 text-sm font-semibold text-rose-950">{defect.title}</p>
                <p className="mt-1 text-xs text-rose-700">
                  {linkedCases.length} linked cases · Retest {toLabel(defect.retestStatus)}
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

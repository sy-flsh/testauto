import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { defects } from '../data/mockData'
import { useCurrentProject } from '../hooks/useCurrentProject'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'
import { formatDate, toLabel, userName } from '../lib/format'
import { useMemo, useState } from 'react'

export function DefectsPage() {
  const workspace = useCurrentWorkspace()
  const project = useCurrentProject()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')

  const rows = useMemo(
    () =>
      defects.filter((defect) => {
        const matchesProject = defect.projectId === project?.id
        const matchesQuery = defect.title.toLowerCase().includes(query.toLowerCase())
        const matchesStatus = status === 'all' || defect.status === status
        return matchesProject && matchesQuery && matchesStatus
      }),
    [project?.id, query, status],
  )

  return (
    <section>
      <PageHeader
        title="Defects"
        description="실패한 실행 결과와 연결된 결함을 추적합니다."
        actions={
          <Button variant="primary">
            <Plus size={16} />
            New defect
          </Button>
        }
      />
      <div className="mb-3 flex flex-col gap-2 md:flex-row">
        <Input placeholder="Search defects" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All status</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </Select>
      </div>
      <div className="grid gap-3">
        {rows.map((defect) => (
          <Link
            key={defect.id}
            to={`/w/${workspace.id}/projects/${project?.id}/defects/${defect.id}`}
            className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="font-semibold text-slate-950">{defect.title}</h2>
                <p className="mt-1 text-sm text-slate-500">{defect.description}</p>
                <p className="mt-3 text-xs text-slate-500">
                  Assignee {userName(defect.assignee)} · Created {formatDate(defect.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <Badge tone={defect.status === 'open' ? 'red' : 'blue'}>{toLabel(defect.status)}</Badge>
                <Badge tone={defect.severity === 'critical' || defect.severity === 'blocker' ? 'red' : 'amber'}>
                  {defect.severity}
                </Badge>
              </div>
            </div>
          </Link>
        ))}
        {!rows.length ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500">조건에 맞는 결함이 없습니다.</p> : null}
      </div>
    </section>
  )
}

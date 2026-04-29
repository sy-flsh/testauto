import { Plus } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { projects, testRuns } from '../data/mockData'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'

export function ProjectsPage() {
  const workspace = useCurrentWorkspace()
  const testCases = useTestCaseStore((state) => state.testCases)
  const rows = projects.filter((project) => project.workspaceId === workspace.id)

  return (
    <section>
      <PageHeader
        title="Projects"
        description="워크스페이스 내부의 제품, 플랫폼, 릴리즈 단위 테스트 자산을 분리합니다."
        actions={
          <Button variant="primary">
            <Plus size={16} />
            New project
          </Button>
        }
      />
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Key</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Cases</th>
              <th className="px-4 py-3">Runs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((project) => (
              <tr key={project.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-950">{project.name}</p>
                  <p className="text-slate-500">{project.description}</p>
                </td>
                <td className="px-4 py-3 font-mono text-slate-600">{project.key}</td>
                <td className="px-4 py-3">
                  <Badge tone="green">{project.status}</Badge>
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {testCases.filter((item) => item.projectId === project.id).length}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {testRuns.filter((item) => item.projectId === project.id).length}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

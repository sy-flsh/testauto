import { Link } from 'react-router-dom'
import { useDataStore } from '../app/dataStore'
import { Badge } from '../components/ui/Badge'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppStore } from '../app/store'
import { searchWorkspace } from '../features/search/searchIndex'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'

export function SearchPage() {
  const workspace = useCurrentWorkspace()
  const query = useAppStore((state) => state.globalQuery)
  const projects = useDataStore((state) => state.projects)
  const testRuns = useDataStore((state) => state.testRuns)
  const defects = useDataStore((state) => state.defects)
  const testCases = useTestCaseStore((state) => state.testCases)
  const results = searchWorkspace(workspace.id, query, testCases, projects, testRuns, defects)

  return (
    <section>
      <PageHeader
        title="검색"
        description="워크스페이스 안의 프로젝트, 테스트 케이스, 실행, 이슈, QA 액션을 통합 검색합니다."
      />
      <div className="workspace-panel overflow-hidden">
        <div className="border-b border-slate-200/70 bg-slate-50/70 px-4 py-3 text-sm text-slate-500">
          검색 결과 {results.length}개 {query ? `· "${query}"` : ''}
        </div>
        <div className="divide-y divide-slate-100">
          {results.map((result) => (
            <Link key={`${result.type}-${result.id}`} to={result.href} className="block p-4 transition hover:bg-slate-50/80">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-medium text-slate-950">{result.title}</h2>
                  {result.description ? (
                    <p className="mt-1 text-sm text-slate-500">{result.description}</p>
                  ) : null}
                </div>
                <Badge tone={result.type === 'Defect' ? 'red' : result.type === 'Test Run' || result.type === 'QA Action' ? 'blue' : 'gray'}>
                  {result.type === 'Defect'
                    ? '이슈'
                    : result.type === 'Test Run'
                      ? '테스트 실행'
                      : result.type === 'QA Action'
                        ? 'QA 액션'
                        : result.type === 'Test Case'
                          ? '테스트 케이스'
                          : result.type === 'Project'
                            ? '프로젝트'
                          : result.type}
                </Badge>
              </div>
            </Link>
          ))}
          {!results.length ? (
            <p className="p-6 text-sm text-slate-500">검색 결과가 없습니다.</p>
          ) : null}
        </div>
      </div>
    </section>
  )
}

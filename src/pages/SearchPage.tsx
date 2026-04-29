import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppStore } from '../app/store'
import { searchWorkspace } from '../features/search/searchIndex'
import { useTestCaseStore } from '../features/test-cases/store'
import { useCurrentWorkspace } from '../hooks/useCurrentWorkspace'

export function SearchPage() {
  const workspace = useCurrentWorkspace()
  const query = useAppStore((state) => state.globalQuery)
  const testCases = useTestCaseStore((state) => state.testCases)
  const results = searchWorkspace(workspace.id, query, testCases)

  return (
    <section>
      <PageHeader
        title="Search"
        description="워크스페이스 안의 프로젝트, 테스트 케이스, 실행, 결함, QA 액션을 통합 검색합니다."
      />
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3 text-sm text-slate-500">
          {results.length} results {query ? `for "${query}"` : ''}
        </div>
        <div className="divide-y divide-slate-100">
          {results.map((result) => (
            <Link key={`${result.type}-${result.id}`} to={result.href} className="block p-4 hover:bg-slate-50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-medium text-slate-950">{result.title}</h2>
                  {result.description ? (
                    <p className="mt-1 text-sm text-slate-500">{result.description}</p>
                  ) : null}
                </div>
                <Badge tone={result.type === 'Defect' ? 'red' : result.type === 'Test Run' || result.type === 'QA Action' ? 'blue' : 'gray'}>
                  {result.type}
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

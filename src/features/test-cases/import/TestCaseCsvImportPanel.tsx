import { FileUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import type { TestCase } from '../types'
import { parseCsvImport } from './parseCsvImport'
import type { ImportPreviewRow } from './types'

type TestCaseCsvImportPanelProps = {
  workspaceId: string
  projectId: string
  onCancel: () => void
  onImport: (testCases: TestCase[]) => void
}

function isTestCase(value: ImportPreviewRow['testCase']): value is TestCase {
  return Boolean(value)
}

export function TestCaseCsvImportPanel({
  workspaceId,
  projectId,
  onCancel,
  onImport,
}: TestCaseCsvImportPanelProps) {
  const [fileName, setFileName] = useState('')
  const [rows, setRows] = useState<ImportPreviewRow[]>([])
  const [warnings, setWarnings] = useState<string[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isParsing, setIsParsing] = useState(false)

  const validRows = useMemo(
    () => rows.filter((row) => row.testCase && !row.errors.length),
    [rows],
  )
  const invalidRows = rows.length - validRows.length
  const selectedCases = validRows
    .filter((row) => selectedIds.includes(row.draftId))
    .map((row) => row.testCase)
    .filter(isTestCase)

  async function handleFileChange(file?: File) {
    if (!file) return
    setFileName(file.name)
    setIsParsing(true)
    const result = await parseCsvImport({
      file,
      workspaceId,
      projectId,
      createdBy: 'u-1',
    })
    setRows(result.rows)
    setWarnings(result.warnings)
    setSelectedIds(
      result.rows
        .filter((row) => row.testCase && !row.errors.length)
        .map((row) => row.draftId),
    )
    setIsParsing(false)
  }

  function toggleRow(rowId: string) {
    setSelectedIds((current) =>
      current.includes(rowId)
        ? current.filter((id) => id !== rowId)
        : [...current, rowId],
    )
  }

  function toggleAllValidRows() {
    const validIds = validRows.map((row) => row.draftId)
    const allSelected = validIds.every((id) => selectedIds.includes(id))
    setSelectedIds(allSelected ? [] : validIds)
  }

  return (
    <div className="workspace-panel mb-4 p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">CSV 가져오기</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            현재 업로드는 보안상 CSV 파일만 지원합니다. XLSX 템플릿은 작성용 예시
            파일입니다. XLSX로 작성한 뒤 CSV로 내보내기하여 업로드해주세요.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="blue">정상 {validRows.length}행</Badge>
          <Badge tone={invalidRows ? 'red' : 'gray'}>오류 {invalidRows}행</Badge>
          <Badge tone="green">선택 {selectedCases.length}개</Badge>
        </div>
      </div>

      <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50/70 p-4">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 text-center">
          <FileUp size={22} className="text-slate-500" />
          <span className="text-sm font-semibold text-slate-800">
            CSV 업로드
          </span>
          <span className="text-xs text-slate-500">
            title/제목, priority/우선순위, status/상태, expectedResult/기대결과
            컬럼이 필요합니다.
          </span>
          <input
            accept=".csv,text/csv"
            className="sr-only"
            type="file"
            onChange={(event) => {
              void handleFileChange(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </label>
        {fileName ? (
          <p className="mt-3 text-center text-sm text-slate-500">
            선택한 파일: {fileName}
          </p>
        ) : null}
      </div>

      {warnings.length ? (
        <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={toggleAllValidRows}
            disabled={!validRows.length}
          >
            {validRows.length &&
            validRows.every((row) => selectedIds.includes(row.draftId))
              ? '정상 행 전체 해제'
              : '정상 행 전체 선택'}
          </Button>
          <a
            className="inline-flex h-9 items-center rounded-md border border-slate-200/80 bg-white px-3 text-sm font-semibold text-slate-700 shadow-[0_1px_1px_rgba(15,23,42,0.025)] transition hover:border-slate-300 hover:bg-slate-50"
            href="/templates/test-cases-import-template.csv"
            download
          >
            CSV 템플릿 다운로드
          </a>
          <a
            className="inline-flex h-9 items-center rounded-md border border-slate-200/80 bg-white px-3 text-sm font-semibold text-slate-700 shadow-[0_1px_1px_rgba(15,23,42,0.025)] transition hover:border-slate-300 hover:bg-slate-50"
            href="/templates/test-case-import-template.xlsx"
            download
          >
            XLSX 템플릿 다운로드
          </a>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onCancel}>
            취소
          </Button>
          <Button
            variant="primary"
            disabled={!selectedCases.length}
            onClick={() => onImport(selectedCases)}
          >
            선택한 케이스 가져오기
          </Button>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-md border border-slate-200/70">
        <table className="workspace-table">
          <thead>
            <tr>
              <th>선택</th>
              <th>행</th>
              <th>상태</th>
              <th>제목</th>
              <th>우선순위</th>
              <th>케이스 상태</th>
              <th>단계</th>
              <th>오류</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isValid = Boolean(row.testCase && !row.errors.length)
              return (
                <tr key={row.draftId}>
                  <td>
                    <input
                      checked={selectedIds.includes(row.draftId)}
                      className="h-4 w-4 rounded border-slate-300 text-slate-950"
                      disabled={!isValid}
                      type="checkbox"
                      onChange={() => toggleRow(row.draftId)}
                    />
                  </td>
                  <td className="text-slate-500">{row.rowNumber}</td>
                  <td>
                    <Badge tone={isValid ? 'green' : 'red'}>
                      {isValid ? '정상' : '오류'}
                    </Badge>
                  </td>
                  <td className="font-medium text-slate-950">
                    {row.testCase?.title ?? String(row.raw.title ?? row.raw['제목'] ?? '-')}
                  </td>
                  <td className="text-slate-600">{row.testCase?.priority ?? '-'}</td>
                  <td className="text-slate-600">{row.testCase?.status ?? '-'}</td>
                  <td className="text-slate-600">{row.testCase?.steps.length ?? '-'}</td>
                  <td className="max-w-sm text-sm text-rose-600">
                    {row.errors.length
                      ? row.errors.map((error) => error.message).join(' / ')
                      : '-'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!rows.length ? (
          <p className="p-6 text-sm text-slate-500">
            {isParsing
              ? 'CSV 파일을 읽는 중입니다.'
              : 'CSV 파일을 선택하면 미리보기가 표시됩니다.'}
          </p>
        ) : null}
      </div>
    </div>
  )
}

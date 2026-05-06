import type { PropsWithChildren } from 'react'

type PageHeaderProps = PropsWithChildren<{
  title: string
  description?: string
  actions?: React.ReactNode
}>

export function PageHeader({
  title,
  description,
  actions,
  children,
}: PageHeaderProps) {
  return (
    <div className="mb-5 flex flex-col gap-4 border-b border-slate-200/70 pb-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-semibold tracking-normal text-slate-950">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500">{description}</p>
        ) : null}
        {children}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  )
}

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
  /** Optional breadcrumb trail rendered above the title. */
  breadcrumb?: ReactNode
  /** Override the default title styling (e.g. the admin page heading). */
  titleClassName?: string
}

export function PageHeader({ title, description, actions, breadcrumb, titleClassName }: PageHeaderProps) {
  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className={cn("text-xl font-semibold", titleClassName)}>
            {title}
          </h1>
          {breadcrumb && (
            <nav
              aria-label="Breadcrumb"
              className="mb-1 text-xs text-slate-500"
            >
              {breadcrumb}
            </nav>
          )}
          {description && (
            <p className="text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="mt-4 sm:mt-0">{actions}</div>}
      </div>
    </div>
  );
}
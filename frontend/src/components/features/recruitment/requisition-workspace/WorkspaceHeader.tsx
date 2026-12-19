import { useLocale } from "@/hooks/use-locale"

/** Props accepted by `WorkspaceHeader`. */
export interface IWorkspaceHeaderProps {
  title: string
  description: string
  count: number
}

/** Reusable header for requisition workspace tabs displaying title, description, and count. */
export function WorkspaceHeader({ title, description, count }: IWorkspaceHeaderProps) {
  const { t } = useLocale()

  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <span className="text-xs text-muted-foreground">
        {t("recruitment:coreDashboard.workspaceHeader.itemsCount", { count })}
      </span>
    </div>
  )
}

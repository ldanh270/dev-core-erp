import { AppDrawer } from "@/components/common"
import { ActivityLogDetailContent } from "@/components/features/security/ActivityLogDetailContent"
import { SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { useLocale } from "@/hooks/use-locale"

/** Props contract for `ActivityLogDetailDrawer`. */
interface IActivityLogDetailDrawerProps {
  logId: string | null
  onClose: () => void
  scope?: "all" | "me"
}

/**
 * Standalone drawer wrapper displaying an activity log's details for non-table views.
 *
 * @param props - Drawer visibility, close handler, and scope (`IActivityLogDetailDrawerProps`).
 */
export function ActivityLogDetailDrawer({
  logId,
  onClose,
  scope = "all",
}: IActivityLogDetailDrawerProps) {
  const { t } = useLocale()

  return (
    <AppDrawer isOpen={!!logId} onClose={onClose}>
      <div className="flex flex-col h-full overflow-y-auto px-6 pt-16 pb-8">
        <SheetTitle className="sr-only">
          {t("security:accessLogs.activityLogs.detail.drawerTitle")}
        </SheetTitle>
        <SheetDescription className="sr-only">
          {t("security:accessLogs.activityLogs.detail.drawerDescription")}
        </SheetDescription>
        <ActivityLogDetailContent logId={logId} scope={scope} />
      </div>
    </AppDrawer>
  )
}

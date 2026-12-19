import { PageCard } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import { formatDateTime } from "@/utils/formatters"

interface IActivityItem {
  id: string
  type: string
  metadata: Record<string, unknown> | null
  createdAt: string
  actor: { fullName: string } | null
}

interface IRequisitionActivityTabProps {
  activities: IActivityItem[]
}

/**
 * Parses dynamic JSON activity metadata safely into a human-readable log string.
 */
function getMetadataMessage(metadata: Record<string, unknown> | null | undefined): string {
  if (!metadata || typeof metadata !== "object") return ""
  if (typeof metadata.message === "string") return metadata.message
  if (typeof metadata.name === "string") return metadata.name
  if (typeof metadata.code === "string") return metadata.code
  return ""
}

/**
 * Pure UI presentational tab rendering audit trail and lifecycle logs
 * for a specific job requisition across candidate moves, rounds, and postings.
 */
export function RequisitionActivityTab({ activities }: IRequisitionActivityTabProps) {
  const { t } = useLocale()

  return (
    <PageCard>
      <h2 className="font-semibold text-foreground">
        {t("recruitment:coreDashboard.requisitionDetail.activity.title")}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        {t("recruitment:coreDashboard.requisitionDetail.activity.description")}
      </p>
      <div className="mt-5 space-y-3">
        {activities.map((activity) => {
          const metaMsg = getMetadataMessage(activity.metadata)
          return (
            <div key={activity.id} className="border-b border-border pb-3 text-sm last:border-0">
              <p className="font-medium text-foreground">
                {activity.actor?.fullName ??
                  t("recruitment:coreDashboard.requisitionDetail.activity.systemActor")}{" "}
                · {activity.type.replaceAll("_", " ")}
              </p>
              {metaMsg && <p className="mt-1 text-xs text-muted-foreground">{metaMsg}</p>}
              <p className="mt-1 text-xs text-muted-foreground">
                {formatDateTime(activity.createdAt)}
              </p>
            </div>
          )
        })}
        {activities.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.activity.empty")}
          </p>
        )}
      </div>
    </PageCard>
  )
}

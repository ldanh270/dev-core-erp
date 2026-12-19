import { StatusPill } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import type { IJobPosting } from "@/types/recruitment.types"

/** Props accepted by `ConnectorStatus`. */
export interface IConnectorStatusProps {
  posting: IJobPosting
}

/** Pure UI presenter rendering connector health pills for third-party recruitment channels. */
export function ConnectorStatus({ posting }: IConnectorStatusProps) {
  const { t } = useLocale()
  const isGoogleForm = posting.channel === "GOOGLE_FORM"

  return !isGoogleForm ? (
    <span className="text-sm text-muted-foreground">—</span>
  ) : posting.connectorStatus === "READY" ? (
    <StatusPill label={t("recruitment:postingsIntake.connectorStatuses.READY")} variant="success" />
  ) : posting.connectorStatus === "ERROR" ? (
    <StatusPill label={t("recruitment:postingsIntake.connectorStatuses.ERROR")} variant="danger" />
  ) : (
    <StatusPill
      label={t("recruitment:postingsIntake.connectorStatuses.NOT_CONFIGURED")}
      variant="warning"
    />
  )
}

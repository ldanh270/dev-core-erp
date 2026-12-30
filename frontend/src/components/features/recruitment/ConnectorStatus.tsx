import { StatusPill } from "@/components/common"
import { POSTING_CHANNEL, POSTING_CONNECTOR_STATUS } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IJobPosting } from "@/types/recruitment.types"

/** Props accepted by `ConnectorStatus`. */
export interface IConnectorStatusProps {
  posting: IJobPosting
}

/** Pure UI presenter rendering connector health pills for third-party recruitment channels. */
export function ConnectorStatus({ posting }: IConnectorStatusProps) {
  const { t } = useLocale()
  const isGoogleForm = posting.channel === POSTING_CHANNEL.GOOGLE_FORM

  return !isGoogleForm ? (
    <span className="text-sm text-muted-foreground">—</span>
  ) : posting.connectorStatus === POSTING_CONNECTOR_STATUS.READY ? (
    <StatusPill label={t("recruitment:postingsIntake.connectorStatuses.READY")} variant="success" />
  ) : posting.connectorStatus === POSTING_CONNECTOR_STATUS.ERROR ? (
    <StatusPill label={t("recruitment:postingsIntake.connectorStatuses.ERROR")} variant="danger" />
  ) : (
    <StatusPill
      label={t("recruitment:postingsIntake.connectorStatuses.NOT_CONFIGURED")}
      variant="warning"
    />
  )
}

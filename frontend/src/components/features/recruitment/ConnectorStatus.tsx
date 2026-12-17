import { StatusPill } from "@/components/common"
import type { IJobPosting } from "@/types/recruitment.types"

/** Props accepted by `ConnectorStatus`. */
export interface IConnectorStatusProps {
  posting: IJobPosting
}

/** Pure UI presenter rendering connector health pills for third-party recruitment channels. */
export function ConnectorStatus({ posting }: IConnectorStatusProps) {
  const isGoogleForm = posting.channel === "GOOGLE_FORM"

  return !isGoogleForm ? (
    <span className="text-sm text-muted-foreground">—</span>
  ) : posting.connectorStatus === "READY" ? (
    <StatusPill label="Sẵn sàng" variant="success" />
  ) : posting.connectorStatus === "ERROR" ? (
    <StatusPill label="Lỗi kết nối" variant="danger" />
  ) : (
    <StatusPill label="Chưa cấu hình" variant="warning" />
  )
}

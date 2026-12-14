import { StatusPill } from "@/components/common"
import type { IJobPosting } from "@/types/recruitment.types"

/** Props accepted by `ConnectorStatus`. */
export interface IConnectorStatusProps {
  posting: IJobPosting
}

/** Pure UI presenter rendering connector health pills for third-party recruitment channels. */
export function ConnectorStatus({ posting }: IConnectorStatusProps) {
  const isGoogleForm = posting.channel === "GOOGLE_FORM"
  if (!isGoogleForm) return <span className="text-sm text-muted-foreground">—</span>

  if (posting.connectorStatus === "READY") {
    return <StatusPill label="Sẵn sàng" variant="success" />
  }
  if (posting.connectorStatus === "ERROR") {
    return <StatusPill label="Lỗi kết nối" variant="danger" />
  }
  return <StatusPill label="Chưa cấu hình" variant="warning" />
}

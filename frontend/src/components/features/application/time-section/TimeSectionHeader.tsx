import { Button } from "@/components/ui/button"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"

import { Trash2 } from "lucide-react"

/** Props accepted by `TimeSectionHeader`. */
export interface ITimeSectionHeaderProps {
  type: string
  formIndex?: number
  onRemove?: () => void
}

const SECTION_TITLE_MAP = new Map<string, string>([
  [APPLICATION_TYPES.LEAVE.LABEL, "Nghỉ phép"],
  [APPLICATION_TYPES.OVERTIME.LABEL, "Tăng ca"],
  [APPLICATION_TYPES.LATE_EARLY.LABEL, "Đi muộn / Về sớm"],
  [APPLICATION_TYPES.SHIFT_SWAP.LABEL, "Đổi ca"],
  [APPLICATION_TYPES.WORK_FROM_HOME.LABEL, "Làm việc từ xa"],
])

/** Header bar for an individual application time-section card with optional remove trigger. */
export function TimeSectionHeader({ type, formIndex, onRemove }: ITimeSectionHeaderProps) {
  const title = SECTION_TITLE_MAP.get(type) ?? "Thời gian"

  return (
    <div className="flex items-center gap-3 rounded-t-xl border-b border-border bg-muted/50 px-5 py-4">
      {formIndex !== undefined && (
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {formIndex + 1}
        </div>
      )}
      <h3 className="flex-1 text-sm font-semibold text-foreground">{title}</h3>
      {onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="gap-1.5 rounded-md text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 size={15} /> Xóa
        </Button>
      )}
    </div>
  )
}

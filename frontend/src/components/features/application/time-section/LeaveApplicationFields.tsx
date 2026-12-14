import { LEAVE_TYPE_OPTIONS } from "@/components/attendance/attendance-ui.meta"
import { DatePicker } from "@/components/common"
import { ApplicationFileUploader } from "@/components/features/application/ApplicationFileUploader"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"

/** Props accepted by `LeaveApplicationFields`. */
export interface ILeaveApplicationFieldsProps {
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  isStartDatePast: boolean
  isEndDateBeforeStart: boolean
}

/** Leave-specific time range, leave category, reason, and attachment fields. */
export function LeaveApplicationFields({
  form,
  set,
  isStartDatePast,
  isEndDateBeforeStart,
}: ILeaveApplicationFieldsProps) {
  return (
    <>
      <div className="mb-4">
        <h4 className="mb-3 text-sm font-bold text-foreground">Thời gian</h4>
        <div className="overflow-hidden rounded-md border border-border bg-background">
          <div className="grid grid-cols-[200px_350px_1fr] border-b border-border bg-muted/30">
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              Kiểu nghỉ
            </div>
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              Thời gian
            </div>
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              Lý do
            </div>
          </div>
          <div className="grid grid-cols-[200px_350px_1fr]">
            <div className="border-r border-border p-3">
              <Select
                value={form.leaveType}
                onValueChange={(value) => {
                  set("leaveType", value)
                }}
              >
                <SelectTrigger className="h-9 rounded-full bg-background px-3 text-xs">
                  <SelectValue placeholder="Chọn kiểu nghỉ" />
                </SelectTrigger>
                <SelectContent>
                  {LEAVE_TYPE_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col justify-center gap-1 border-r border-border p-3">
              <div className="flex items-center gap-2">
                <DatePicker
                  value={form.startDate || null}
                  onChange={(val) => {
                    set("startDate", val || "")
                  }}
                  placeholder="Từ ngày"
                  size="sm"
                  triggerClassName="w-36"
                />
                <span className="text-muted-foreground/70">-</span>
                <DatePicker
                  value={form.endDate || null}
                  minDate={form.startDate}
                  onChange={(val) => {
                    set("endDate", val || "")
                  }}
                  placeholder="Đến ngày"
                  size="sm"
                  triggerClassName="w-36"
                />
              </div>
              {isStartDatePast && (
                <span className="text-xs text-destructive">Thời gian không được ở quá khứ</span>
              )}
              {isEndDateBeforeStart && (
                <span className="text-xs text-destructive">Ngày kết thúc không được nhỏ hơn</span>
              )}
            </div>
            <div className="flex items-center p-3">
              <input
                type="text"
                placeholder="Nhập lý do"
                value={form.reason}
                onChange={(e) => {
                  set("reason", e.target.value)
                }}
                className="h-9 w-full rounded-full border border-input bg-background px-4 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-2 flex items-center gap-1 text-xs font-medium text-foreground">
          Chứng từ đính kèm
          <span className="font-normal text-muted-foreground">
            (Hỗ trợ định dạng: JPEG, PNG, WEBP, GIF, PDF. Tối đa 10MB)
          </span>
        </label>
        <ApplicationFileUploader
          onUploadSuccess={(url) => {
            set("documentUrl", url)
          }}
        />
        {form.documentUrl && (
          <div className="mt-2 flex items-center gap-1 text-xs font-medium text-primary">
            Đã tải lên tệp:{" "}
            <a
              href={form.documentUrl}
              target="_blank"
              rel="noreferrer"
              className="underline transition-colors hover:text-primary/80"
            >
              Xem tài liệu
            </a>
          </div>
        )}
      </div>
    </>
  )
}

import { TimePicker } from "@/components/common"
import { ApplicationFileUploader } from "@/components/features/application/ApplicationFileUploader"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"

/** Props accepted by `ForgotCardApplicationFields`. */
export interface IForgotCardApplicationFieldsProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
}

/** Check-in/check-out time pickers and evidence uploader for forgot-card applications. */
export function ForgotCardApplicationFields({
  type,
  form,
  set,
}: IForgotCardApplicationFieldsProps) {
  if (type !== APPLICATION_TYPES.FORGOT_CARD.LABEL) return null

  return (
    <>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">Giờ vào</label>
        <TimePicker
          value={form.checkInAt}
          onChange={(val) => {
            set("checkInAt", val)
          }}
          placeholder="Chọn giờ vào..."
          size="sm"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">Giờ ra</label>
        <TimePicker
          value={form.checkOutAt}
          onChange={(val) => {
            set("checkOutAt", val)
          }}
          placeholder="Chọn giờ ra..."
          size="sm"
        />
      </div>
      <div className="col-span-2 space-y-1.5">
        <label className="text-xs font-medium text-foreground">Chứng từ đính kèm</label>
        <ApplicationFileUploader
          onUploadSuccess={(url) => {
            set("documentUrl", url)
          }}
        />
        {form.documentUrl && (
          <div className="mt-1 text-xs font-medium text-primary">
            Đã tải lên tệp:{" "}
            <a href={form.documentUrl} target="_blank" rel="noreferrer" className="underline">
              Xem tài liệu
            </a>
          </div>
        )}
      </div>
    </>
  )
}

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
import { useLocale } from "@/hooks/use-locale"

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
  const { t } = useLocale()

  return (
    <>
      <div className="mb-4">
        <h4 className="mb-3 text-sm font-bold text-foreground">
          {t("application:createPage.timeSection.leaveFields.heading")}
        </h4>
        <div className="overflow-hidden rounded-md border border-border bg-background">
          <div className="grid grid-cols-[200px_350px_1fr] border-b border-border bg-muted/30">
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              {t("application:createPage.timeSection.leaveFields.leaveTypeCol")}
            </div>
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              {t("application:createPage.timeSection.leaveFields.timeRangeCol")}
            </div>
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              {t("application:createPage.timeSection.leaveFields.reasonCol")}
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
                  <SelectValue
                    placeholder={t(
                      "application:createPage.timeSection.leaveFields.leaveTypePlaceholder",
                    )}
                  />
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
                  placeholder={t(
                    "application:createPage.timeSection.leaveFields.fromDatePlaceholder",
                  )}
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
                  placeholder={t(
                    "application:createPage.timeSection.leaveFields.toDatePlaceholder",
                  )}
                  size="sm"
                  triggerClassName="w-36"
                />
              </div>
              {isStartDatePast && (
                <span className="text-xs text-destructive">
                  {t("application:createPage.timeSection.dateFields.pastDateError")}
                </span>
              )}
              {isEndDateBeforeStart && (
                <span className="text-xs text-destructive">
                  {t("application:createPage.timeSection.leaveFields.endBeforeStartShortError")}
                </span>
              )}
            </div>
            <div className="flex items-center p-3">
              <input
                type="text"
                placeholder={t("application:createPage.timeSection.leaveFields.reasonPlaceholder")}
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
          {t("application:createPage.timeSection.leaveFields.evidenceLabel")}
          <span className="font-normal text-muted-foreground">
            {t("application:createPage.timeSection.leaveFields.evidenceFormatHint")}
          </span>
        </label>
        <ApplicationFileUploader
          onUploadSuccess={(url) => {
            set("documentUrl", url)
          }}
        />
        {form.documentUrl && (
          <div className="mt-2 flex items-center gap-1 text-xs font-medium text-primary">
            {t("application:createPage.timeSection.leaveFields.uploadedPrefix")}{" "}
            <a
              href={form.documentUrl}
              target="_blank"
              rel="noreferrer"
              className="underline transition-colors hover:text-primary/80"
            >
              {t("application:createPage.timeSection.leaveFields.viewDocument")}
            </a>
          </div>
        )}
      </div>
    </>
  )
}

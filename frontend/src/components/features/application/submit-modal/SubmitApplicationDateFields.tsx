import { DatePicker } from "@/components/common"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"

/** Visual metadata describing an application category banner. */
export interface IApplicationTypeBannerMeta {
  label: string
  color: string
  bg: string
  border: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}

/** Props contract for `SubmitApplicationDateFields`. */
export interface ISubmitApplicationDateFieldsProps {
  selectedType: string
  meta: IApplicationTypeBannerMeta
  startDate: string
  endDate: string
  onStartDateChange: (val: string) => void
  onEndDateChange: (val: string) => void
}

const SINGLE_DATE_APPLICATION_TYPES: string[] = [
  APPLICATION_TYPES.OVERTIME.LABEL,
  APPLICATION_TYPES.SHIFT_SWAP.LABEL,
  APPLICATION_TYPES.LATE_EARLY.LABEL,
  APPLICATION_TYPES.RESIGNATION.LABEL,
]

/**
 * Renders the selected application type banner and start/end date picker row
 * inside `SubmitApplicationModal`.
 *
 * @param props - Active type, visual metadata, date values, and change handlers (`ISubmitApplicationDateFieldsProps`).
 */
export function SubmitApplicationDateFields({
  selectedType,
  meta,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: ISubmitApplicationDateFieldsProps) {
  const { t } = useLocale()
  const Icon = meta.icon
  const hideEndDate = SINGLE_DATE_APPLICATION_TYPES.includes(selectedType)

  return (
    <>
      <div className={`flex items-center gap-2.5 p-3 rounded-xl border ${meta.border} ${meta.bg}`}>
        <Icon size={16} className={meta.color} />
        <span className={`text-sm font-semibold ${meta.color}`}>{meta.label}</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {selectedType === APPLICATION_TYPES.LATE_EARLY.LABEL
              ? t("application:submitModal.workDateRequired")
              : selectedType === APPLICATION_TYPES.RESIGNATION.LABEL
                ? t("application:submitModal.resignationDateRequired")
                : t("application:submitModal.startDateRequired")}
          </label>
          <DatePicker
            value={startDate || null}
            onChange={(val) => {
              onStartDateChange(val || "")
            }}
            placeholder={t("application:submitModal.selectDatePlaceholder")}
            size="sm"
          />
        </div>
        {!hideEndDate && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              {t("application:submitModal.endDateLabel")}
            </label>
            <DatePicker
              value={endDate || null}
              minDate={startDate}
              onChange={(val) => {
                onEndDateChange(val || "")
              }}
              placeholder={t("application:submitModal.endDatePlaceholder")}
              size="sm"
            />
          </div>
        )}
      </div>
    </>
  )
}

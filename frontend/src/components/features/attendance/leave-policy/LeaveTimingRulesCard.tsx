import { PageCard } from "@/components/common"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useLocale } from "@/hooks/use-locale"

/** Props for the leave submission timing and backdate limits card. */
export interface ILeaveTimingRulesCardProps {
  allowBackdatedLeave: boolean
  maxBackdateDays: string
  cutoffMinutesBeforeShift: string
  onAllowBackdatedLeaveChange: (checked: boolean) => void
  onMaxBackdateDaysChange: (value: string) => void
  onCutoffMinutesBeforeShiftChange: (value: string) => void
}

/**
 * Renders the leave submission timing rules card covering backdated leave
 * allowance, maximum backdate days, and pre-shift cutoff minutes.
 *
 * @param props - Controlled timing settings and change callbacks (`ILeaveTimingRulesCardProps`).
 */
export function LeaveTimingRulesCard({
  allowBackdatedLeave,
  maxBackdateDays,
  cutoffMinutesBeforeShift,
  onAllowBackdatedLeaveChange,
  onMaxBackdateDaysChange,
  onCutoffMinutesBeforeShiftChange,
}: ILeaveTimingRulesCardProps) {
  const { t } = useLocale()

  return (
    <PageCard
      padding="sm"
      title={t("leave:policyPage.timingSectionTitle")}
      bodyClassName="space-y-4"
    >
      <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
        <span className="text-sm font-medium text-foreground">
          {t("leave:policyPage.allowBackdatedLabel")}
        </span>
        <Switch checked={allowBackdatedLeave} onCheckedChange={onAllowBackdatedLeaveChange} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("leave:policyPage.maxBackdateDaysLabel")}
          </label>
          <Input
            type="number"
            min={0}
            max={365}
            value={maxBackdateDays}
            onChange={(event) => {
              onMaxBackdateDaysChange(event.target.value)
            }}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("leave:policyPage.cutoffMinutesLabel")}
          </label>
          <Input
            type="number"
            min={0}
            max={1440}
            value={cutoffMinutesBeforeShift}
            onChange={(event) => {
              onCutoffMinutesBeforeShiftChange(event.target.value)
            }}
          />
        </div>
      </div>
    </PageCard>
  )
}

import { EmptyState, QueryState } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployeeSalaryConfig } from "@/types/payroll.types"
import { formatCurrencyVND as formatCurrency, formatDateVN as formatDate } from "@/utils/formatters"

import { Calendar, Loader2 } from "lucide-react"

/** Props for the historical salary configuration timeline. */
export interface ISalaryConfigHistoryTimelineProps {
  history?: IEmployeeSalaryConfig[]
  isLoading: boolean
}

/**
 * Presentational timeline listing historical salary configuration revisions for an employee.
 *
 * @param props - Revision history items and loading state.
 */
export function SalaryConfigHistoryTimeline({
  history,
  isLoading,
}: ISalaryConfigHistoryTimelineProps) {
  const { t } = useLocale()

  return (
    <QueryState
      data={history}
      isLoading={isLoading}
      loadingFallback={
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="size-6  animate-spin text-muted-foreground" />
        </div>
      }
      emptyFallback={
        <EmptyState
          compact
          icon={Calendar}
          title={t("payroll:salaryTemplates.employeeSalary.historyTimeline.emptyTitle")}
        />
      }
    >
      {(items) => (
        <div className="relative pl-6 border-l border-muted space-y-6 text-xs">
          {items.map((item) => (
            <div key={item.id} className="relative">
              <div className="absolute -left-8.5 top-0.5 size-5  rounded-full border border-background bg-muted flex items-center justify-center">
                <Calendar className="size-3  text-muted-foreground" />
              </div>

              <div className="bg-muted/30 hover:bg-muted/50 p-3 rounded-lg border border-border/50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-foreground">
                    {t("payroll:salaryTemplates.employeeSalary.historyTimeline.effectiveFrom", {
                      date: formatDate(item.effectiveFrom),
                    })}
                  </span>
                  {item.effectiveTo ? (
                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      {t("payroll:salaryTemplates.employeeSalary.historyTimeline.effectiveTo", {
                        date: formatDate(item.effectiveTo),
                      })}
                    </span>
                  ) : (
                    <span className="text-[10px] text-success bg-success/10 px-2 py-0.5 rounded-full">
                      {t("payroll:salaryTemplates.employeeSalary.historyTimeline.active")}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-muted-foreground mb-2">
                  <div>
                    {t("payroll:salaryTemplates.employeeSalary.historyTimeline.baseSalaryLabel")}{" "}
                    <span className="font-semibold text-foreground">
                      {formatCurrency(Number(item.baseSalary))}
                    </span>
                  </div>
                </div>

                {item.note && (
                  <div className="mt-2 text-[11px] text-muted-foreground italic bg-background p-1.5 rounded border border-border/30">
                    {t("payroll:salaryTemplates.employeeSalary.historyTimeline.note", {
                      note: item.note,
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </QueryState>
  )
}

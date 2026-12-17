import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import type { useEmployeeWeeklyScheduleSection } from "@/hooks/employees/use-employee-weekly-schedule-section"
import { useLocale } from "@/hooks/use-locale"

import { CalendarRange } from "lucide-react"
import { Controller } from "react-hook-form"

type WeeklyScheduleSectionState = ReturnType<typeof useEmployeeWeeklyScheduleSection>

interface IEmployeeWeeklyScheduleSectionProps {
  section: WeeklyScheduleSectionState
  /** Hidden for PART_TIME — they use project Spent Time, not company weekly templates. */
  hidden?: boolean
}

/**
 * Weekly shift template picker in employee edit drawer.
 * PART_TIME employees skip this block — hours are tracked via project Spent Time instead.
 */
export function EmployeeWeeklyScheduleSection({
  section,
  hidden,
}: IEmployeeWeeklyScheduleSectionProps) {
  const { t } = useLocale()
  const { form, activeTemplates, selectedTemplate, activeSchedule, isScheduleLoading } = section

  const {
    control,
    formState: { errors },
  } = form

  return hidden ? null : (
    <section>
      <h3 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        {t("employees:directoryWizard.weeklySchedule.title")}
      </h3>
      <div className="border border-border rounded-xl p-4 bg-card space-y-4">
        <div className="flex items-start gap-3 rounded-lg bg-muted/30 p-3">
          <CalendarRange className="h-4 w-4 text-primary mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            {t("employees:directoryWizard.weeklySchedule.hint")}
          </p>
        </div>

        {isScheduleLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
        ) : (
          <>
            {activeSchedule?.templateId && selectedTemplate ? (
              <p className="text-xs text-muted-foreground">
                {t("employees:directoryWizard.weeklySchedule.currentlyApplied")}{" "}
                <span className="font-medium text-foreground">{selectedTemplate.name}</span>
                {activeSchedule.cycleWeeks
                  ? activeSchedule.cycleWeeks === 1
                    ? t("employees:directoryWizard.weeklySchedule.cycleWeeksPerCycleOne", {
                        count: activeSchedule.cycleWeeks,
                      })
                    : t("employees:directoryWizard.weeklySchedule.cycleWeeksPerCycleOther", {
                        count: activeSchedule.cycleWeeks,
                      })
                  : ""}
              </p>
            ) : activeSchedule && !activeSchedule.templateId ? (
              <p className="text-xs text-muted-foreground">
                {t("employees:directoryWizard.weeklySchedule.manualScheduleNotice")}
              </p>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="weekly-template" className="text-[12px] text-muted-foreground">
                {t("employees:directoryWizard.weeklySchedule.templateLabel")}
              </Label>
              <Controller
                control={control}
                name="templateId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="weekly-template"
                      className={`rounded-full bg-background ${errors.templateId ? "border-destructive" : ""}`}
                    >
                      <SelectValue
                        placeholder={t(
                          "employees:directoryWizard.weeklySchedule.templatePlaceholder",
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {activeTemplates.length === 0 ? (
                        <SelectItem value="__none__" disabled>
                          {t("employees:directoryWizard.weeklySchedule.noActiveTemplates")}
                        </SelectItem>
                      ) : (
                        activeTemplates.map((template) => (
                          <SelectItem key={template.id} value={template.id}>
                            {template.cycleWeeks === 1
                              ? t("employees:directoryWizard.weeklySchedule.templateOptionOne", {
                                  name: template.name,
                                  count: template.cycleWeeks,
                                })
                              : t("employees:directoryWizard.weeklySchedule.templateOptionOther", {
                                  name: template.name,
                                  count: template.cycleWeeks,
                                })}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.templateId ? (
                <p className="text-xs text-destructive">{errors.templateId.message}</p>
              ) : null}
            </div>

            {selectedTemplate ? (
              <p className="text-xs text-muted-foreground">
                {selectedTemplate.cycleWeeks === 1
                  ? t("employees:directoryWizard.weeklySchedule.cycleSummaryOne", {
                      count: selectedTemplate.cycleWeeks,
                    })
                  : t("employees:directoryWizard.weeklySchedule.cycleSummaryOther", {
                      count: selectedTemplate.cycleWeeks,
                    })}
              </p>
            ) : null}
          </>
        )}
      </div>
    </section>
  )
}

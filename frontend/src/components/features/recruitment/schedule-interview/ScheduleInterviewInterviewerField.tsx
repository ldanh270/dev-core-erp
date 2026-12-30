import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useLocale } from "@/hooks/use-locale"

import { UserCheck } from "lucide-react"

/** Minimal employee summary rendered in the interviewer dropdown. */
export interface IInterviewerOption {
  id: string
  fullName: string
}

/** Props contract for `ScheduleInterviewInterviewerField`. */
export interface IScheduleInterviewInterviewerFieldProps {
  employees: IInterviewerOption[]
  interviewerId: string
  onInterviewerIdChange: (val: string) => void
}

/**
 * Renders the lead interviewer employee selector inside `ScheduleInterviewDialog`.
 *
 * @param props - Available employee options, selected interviewer ID, and change callback (`IScheduleInterviewInterviewerFieldProps`).
 */
export function ScheduleInterviewInterviewerField({
  employees,
  interviewerId,
  onInterviewerIdChange,
}: IScheduleInterviewInterviewerFieldProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
        <UserCheck className="size-3.5 text-purple-500" />
        <span>{t("recruitment:interviewsOffers.scheduleDialog.interviewerLabel")}</span>
      </Label>
      <Select value={interviewerId} onValueChange={onInterviewerIdChange}>
        <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
          <SelectValue
            placeholder={t("recruitment:interviewsOffers.scheduleDialog.interviewerPlaceholder")}
          />
        </SelectTrigger>
        <SelectContent className="rounded-xl border-border bg-popover shadow-lg max-h-56">
          {employees.map((employee) => (
            <SelectItem
              key={employee.id}
              value={employee.id}
              className="text-xs font-medium py-2 rounded-xl cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-primary text-[10px] font-bold">
                  {employee.fullName.charAt(0)}
                </div>
                <span className="font-semibold text-foreground">{employee.fullName}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

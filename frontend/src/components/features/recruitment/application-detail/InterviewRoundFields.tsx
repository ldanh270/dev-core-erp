import { InterviewSchedulePicker } from "@/components/features/recruitment/application-detail/InterviewSchedulePicker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"
import type { IRecruitmentPipelineStage } from "@/types/recruitment.types"

import { Layers, UserCheck } from "lucide-react"

function InterviewStageSelectField({
  title,
  setTitle,
  dynamicStages,
}: {
  title: string
  setTitle: (v: string) => void
  dynamicStages: IRecruitmentPipelineStage[]
}) {
  const { t } = useLocale()

  return (
    <div className="space-y-1.5">
      <Label className="flex items-center justify-between text-xs font-bold text-foreground">
        <div className="flex items-center gap-1.5">
          <Layers className="size-3.5 text-primary" />
          <span>
            {t("recruitment:candidatesKanban.applicationDetail.interviewDialogs.fields.stageLabel")}
          </span>
        </div>
        <span className="text-[10px] font-normal text-muted-foreground">
          {t("recruitment:candidatesKanban.applicationDetail.interviewDialogs.fields.stageHint")}
        </span>
      </Label>
      {dynamicStages.length > 0 ? (
        <Select value={title} onValueChange={setTitle}>
          <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold transition-colors hover:border-primary/50">
            <SelectValue
              placeholder={t(
                "recruitment:candidatesKanban.applicationDetail.interviewDialogs.fields.stagePlaceholder",
              )}
            />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border bg-popover shadow-lg">
            {dynamicStages.map((stg) => (
              <SelectItem
                key={stg.id}
                value={stg.name}
                className="cursor-pointer rounded-xl py-2 text-xs font-medium"
              >
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-primary" />
                  <span className="font-semibold">{stg.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
          }}
          placeholder={t(
            "recruitment:candidatesKanban.applicationDetail.interviewDialogs.fields.stageInputPlaceholder",
          )}
          className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold"
        />
      )}
    </div>
  )
}

function InterviewInterviewerSelectField({
  interviewerId,
  setInterviewerId,
  employees,
}: {
  interviewerId: string
  setInterviewerId: (v: string) => void
  employees: IEmployee[]
}) {
  const { t } = useLocale()

  return (
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1.5 text-xs font-bold text-foreground">
        <UserCheck className="size-3.5 text-purple-500" />
        <span>
          {t(
            "recruitment:candidatesKanban.applicationDetail.interviewDialogs.fields.interviewerLabel",
          )}
        </span>
      </Label>
      <Select value={interviewerId} onValueChange={setInterviewerId}>
        <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold transition-colors hover:border-primary/50">
          <SelectValue
            placeholder={t(
              "recruitment:candidatesKanban.applicationDetail.interviewDialogs.fields.interviewerPlaceholder",
            )}
          />
        </SelectTrigger>
        <SelectContent className="max-h-56 rounded-xl border-border bg-popover shadow-lg">
          {employees.map((emp) => (
            <SelectItem
              key={emp.id}
              value={emp.id}
              className="cursor-pointer rounded-xl py-2 text-xs font-medium"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">
                  {emp.fullName.charAt(0)}
                </div>
                <span className="font-semibold text-foreground">{emp.fullName}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export interface IInterviewRoundFieldsProps {
  title: string
  setTitle: (v: string) => void
  formatVal: string
  setFormatVal: (v: string) => void
  duration: string
  setDuration: (v: string) => void
  scheduledAt: string
  setScheduledAt: (v: string) => void
  interviewerId: string
  setInterviewerId: (v: string) => void
  dynamicStages: IRecruitmentPipelineStage[]
  employees: IEmployee[]
}

/**
 * Pure UI presentational component composing input controls for interview round attributes:
 * stage selection, format picker, duration, datetime slot picker, and interviewer assignment.
 */
export function InterviewRoundFields({
  title,
  setTitle,
  formatVal,
  setFormatVal,
  duration,
  setDuration,
  scheduledAt,
  setScheduledAt,
  interviewerId,
  setInterviewerId,
  dynamicStages,
  employees,
}: IInterviewRoundFieldsProps) {
  return (
    <div className="space-y-4 py-3">
      <InterviewStageSelectField title={title} setTitle={setTitle} dynamicStages={dynamicStages} />

      <InterviewSchedulePicker
        formatVal={formatVal}
        setFormatVal={setFormatVal}
        duration={duration}
        setDuration={setDuration}
        scheduledAt={scheduledAt}
        setScheduledAt={setScheduledAt}
      />

      <InterviewInterviewerSelectField
        interviewerId={interviewerId}
        setInterviewerId={setInterviewerId}
        employees={employees}
      />
    </div>
  )
}

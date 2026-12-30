import { DatePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { INTERVIEW_FORMAT } from "@/config/entities/recruitment.config"
import {
  INTERVIEW_DURATION_OPTIONS,
  INTERVIEW_TIME_OPTIONS,
} from "@/hooks/recruitment/use-schedule-interview-dialog"
import { useLocale } from "@/hooks/use-locale"
import { formatDateTime } from "@/utils/formatters"

import { Calendar, CalendarClock, Clock, MapPin, Phone, Video } from "lucide-react"

/** Props contract for `ScheduleInterviewTimingFields`. */
export interface IScheduleInterviewTimingFieldsProps {
  format: string
  onFormatChange: (val: string) => void
  durationMinutes: string
  onDurationMinutesChange: (val: string) => void
  scheduledAt: string
  onScheduledAtChange: (val: string) => void
  intlLocale: string
}

/**
 * Renders the 3-column interview format, duration, and date-time popover picker
 * row inside `ScheduleInterviewDialog`.
 *
 * @param props - Controlled timing field values, setters, and locale formatting code (`IScheduleInterviewTimingFieldsProps`).
 */
export function ScheduleInterviewTimingFields({
  format,
  onFormatChange,
  durationMinutes,
  onDurationMinutesChange,
  scheduledAt,
  onScheduledAtChange,
}: IScheduleInterviewTimingFieldsProps) {
  const { t } = useLocale()

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-foreground flex items-center gap-1">
          <Video className="size-3 text-blue-500" />
          <span>{t("recruitment:interviewsOffers.scheduleDialog.formatLabel")}</span>
        </Label>
        <Select value={format} onValueChange={onFormatChange}>
          <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border bg-popover shadow-lg">
            <SelectItem
              value={INTERVIEW_FORMAT.VIDEO_CALL}
              className="text-xs font-medium py-1.5 rounded-xl cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <Video className="size-3 text-blue-500" />
                <span>{t("recruitment:interviewsOffers.scheduleDialog.formats.online")}</span>
              </div>
            </SelectItem>
            <SelectItem
              value={INTERVIEW_FORMAT.IN_PERSON}
              className="text-xs font-medium py-1.5 rounded-xl cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <MapPin className="size-3 text-emerald-500" />
                <span>{t("recruitment:interviewsOffers.scheduleDialog.formats.inPerson")}</span>
              </div>
            </SelectItem>
            <SelectItem
              value={INTERVIEW_FORMAT.PHONE}
              className="text-xs font-medium py-1.5 rounded-xl cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <Phone className="size-3 text-purple-500" />
                <span>{t("recruitment:interviewsOffers.scheduleDialog.formats.phone")}</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-foreground flex items-center gap-1">
          <Clock className="size-3 text-amber-500" />
          <span>{t("recruitment:interviewsOffers.scheduleDialog.durationLabel")}</span>
        </Label>
        <Select value={String(durationMinutes)} onValueChange={onDurationMinutesChange}>
          <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border bg-popover shadow-lg">
            {INTERVIEW_DURATION_OPTIONS.map((minutes) => (
              <SelectItem key={minutes} value={String(minutes)} className="text-xs font-medium">
                {t("recruitment:interviewsOffers.common.durationMinutes", { minutes })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-foreground flex items-center gap-1">
          <CalendarClock className="size-3 text-emerald-500" />
          <span>{t("recruitment:interviewsOffers.scheduleDialog.timeLabel")}</span>
        </Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full justify-start rounded-2xl border border-border/70 bg-background px-3 text-xs font-semibold hover:border-primary/50 transition-colors shadow-2xs"
            >
              <Calendar className="mr-1.5 size-3.5 text-emerald-500 shrink-0" />
              <span className="truncate">
                {scheduledAt
                  ? formatDateTime(scheduledAt, {
                      dateStyle: "short",
                      timeStyle: "short",
                    })
                  : t("recruitment:interviewsOffers.scheduleDialog.selectDateTimePlaceholder")}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-64 p-3 rounded-2xl space-y-3 bg-popover border border-border shadow-xl"
          >
            <div className="space-y-1">
              <Label className="text-[11px] font-bold text-muted-foreground">
                {t("recruitment:interviewsOffers.scheduleDialog.selectDateLabel")}
              </Label>
              <DatePicker
                value={scheduledAt ? scheduledAt.split("T")[0] : null}
                onChange={(val) => {
                  const timeVal = scheduledAt.split("T")[1] || "09:00"
                  onScheduledAtChange(val ? `${val}T${timeVal}` : "")
                }}
                size="sm"
                placeholder={t("recruitment:interviewsOffers.scheduleDialog.selectDatePlaceholder")}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] font-bold text-muted-foreground">
                {t("recruitment:interviewsOffers.scheduleDialog.selectTimeLabel")}
              </Label>
              <Select
                value={scheduledAt.split("T")[1]?.substring(0, 5) || "09:00"}
                onValueChange={(timeVal) => {
                  const dateVal =
                    scheduledAt.split("T")[0] || new Date().toISOString().split("T")[0]
                  onScheduledAtChange(`${dateVal}T${timeVal}`)
                }}
              >
                <SelectTrigger className="h-9 rounded-full border-border/70 text-xs font-semibold">
                  <SelectValue
                    placeholder={t(
                      "recruitment:interviewsOffers.scheduleDialog.selectTimePlaceholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent className="max-h-48 rounded-xl">
                  {INTERVIEW_TIME_OPTIONS.map((timeOption) => (
                    <SelectItem key={timeOption} value={timeOption} className="text-xs font-medium">
                      {timeOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}

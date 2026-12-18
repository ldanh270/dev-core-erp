import type { IDataTableColumn } from "@/components/common"
import { StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  INTERVIEW_FORMAT_LABELS,
  INTERVIEW_RESULT,
  INTERVIEW_RESULT_LABELS,
  INTERVIEW_TYPE_LABELS,
} from "@/config/entities/recruitment.config"
import { getTableColWidthPx } from "@/config/table-columns.config"
import { getCurrentLocale, i18n } from "@/i18n"
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/i18n.constants"
import type { IInterviewRound } from "@/types/recruitment.types"

import { format, parseISO } from "date-fns"
import { enUS, vi } from "date-fns/locale"
import { Eye, MapPin, Video } from "lucide-react"

const RESULT_VARIANT_MAP = new Map<string, "success" | "warning" | "danger" | "neutral">([
  [INTERVIEW_RESULT.PASS, "success"],
  [INTERVIEW_RESULT.FAIL, "danger"],
  [INTERVIEW_RESULT.PENDING, "warning"],
  [INTERVIEW_RESULT.NO_SHOW, "danger"],
])

export interface IInterviewsColumnsOptions {
  onViewDetails: (interview: IInterviewRound) => void
  lng?: SupportedLocale
}

/**
 * Factory function defining data table column schema for interview rounds.
 */
export function getInterviewsColumns({
  onViewDetails,
  lng,
}: IInterviewsColumnsOptions): IDataTableColumn<IInterviewRound>[] {
  const activeLocale = lng ?? getCurrentLocale()
  const lngOpt = lng ? { lng } : {}
  const dateLocale = activeLocale === SUPPORTED_LOCALES.EN ? enUS : vi
  const interviewTypeLabels = new Map(Object.entries(INTERVIEW_TYPE_LABELS))
  const interviewFormatLabels = new Map(Object.entries(INTERVIEW_FORMAT_LABELS))
  const interviewResultLabels = new Map(Object.entries(INTERVIEW_RESULT_LABELS))

  return [
    {
      id: "candidate",
      header: i18n.t("recruitment:interviewsOffers.interviewsPage.columns.candidate", lngOpt),
      minWidth: getTableColWidthPx("TITLE"),
      sticky: true,
      cell: (interview) => (
        <span className="font-medium text-foreground">{interview.candidateName}</span>
      ),
    },
    {
      id: "position",
      header: i18n.t("recruitment:interviewsOffers.interviewsPage.columns.position", lngOpt),
      minWidth: getTableColWidthPx("SCHEDULE"),
      hideBelow: "md",
      cell: (interview) => (
        <span className="text-muted-foreground text-sm">{interview.positionTitle}</span>
      ),
    },
    {
      id: "round",
      header: i18n.t("recruitment:interviewsOffers.interviewsPage.columns.round", lngOpt),
      width: getTableColWidthPx("CODE"),
      cell: (interview) => (
        <Badge variant="outline" className="rounded-full text-[11px]">
          {i18n.t("recruitment:interviewsOffers.common.round", {
            round: interview.roundNumber,
            ...lngOpt,
          })}
        </Badge>
      ),
    },
    {
      id: "type",
      header: i18n.t("recruitment:interviewsOffers.interviewsPage.columns.type", lngOpt),
      width: getTableColWidthPx("TYPE"),
      hideBelow: "lg",
      cell: (interview) => (
        <span className="text-sm">
          {interview.interviewType
            ? (interviewTypeLabels.get(interview.interviewType) ?? interview.interviewType)
            : interview.title ||
              i18n.t("recruitment:interviewsOffers.common.interviewFallback", lngOpt)}
        </span>
      ),
    },
    {
      id: "time",
      header: i18n.t("recruitment:interviewsOffers.interviewsPage.columns.time", lngOpt),
      width: getTableColWidthPx("SCHEDULE"),
      cell: (interview) => {
        if (!interview.scheduledAt) {
          return <span className="text-muted-foreground text-xs">—</span>
        }
        try {
          return (
            <div className="text-sm">
              <p className="font-medium text-foreground">
                {format(parseISO(interview.scheduledAt), "dd/MM/yyyy", { locale: dateLocale })}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {format(parseISO(interview.scheduledAt), "HH:mm", { locale: dateLocale })}
                {interview.durationMinutes &&
                  ` ${i18n.t("recruitment:interviewsOffers.common.durationMinutesParen", {
                    minutes: interview.durationMinutes,
                    ...lngOpt,
                  })}`}
              </p>
            </div>
          )
        } catch {
          return <span className="text-sm">{interview.scheduledAt}</span>
        }
      },
    },
    {
      id: "format",
      header: i18n.t("recruitment:interviewsOffers.interviewsPage.columns.format", lngOpt),
      width: getTableColWidthPx("TYPE"),
      hideBelow: "lg",
      cell: (interview) => (
        <div className="flex items-center gap-1.5 text-sm">
          {interview.format === "VIDEO_CALL" ? (
            <Video className="h-3.5 w-3.5 text-muted-foreground" />
          ) : (
            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          <span>
            {(interview.format && interviewFormatLabels.get(interview.format)) ||
              interview.format ||
              "—"}
          </span>
        </div>
      ),
    },
    {
      id: "result",
      header: i18n.t("recruitment:interviewsOffers.interviewsPage.columns.result", lngOpt),
      width: getTableColWidthPx("STATUS"),
      cell: (interview) => (
        <StatusPill
          label={
            interview.result
              ? (interviewResultLabels.get(interview.result) ?? interview.result)
              : i18n.t("recruitment:interviewsOffers.interviewsPage.columns.pendingShort", lngOpt)
          }
          variant={
            interview.result ? (RESULT_VARIANT_MAP.get(interview.result) ?? "warning") : "warning"
          }
        />
      ),
    },
    {
      id: "actions",
      header: "",
      width: getTableColWidthPx("INDEX"),
      align: "right",
      cell: (interview) => (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-muted"
              onClick={(e) => {
                e.stopPropagation()
                onViewDetails(interview)
              }}
            >
              <Eye className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {i18n.t(
              "recruitment:interviewsOffers.interviewsPage.columns.viewDetailsTooltip",
              lngOpt,
            )}
          </TooltipContent>
        </Tooltip>
      ),
    },
  ]
}

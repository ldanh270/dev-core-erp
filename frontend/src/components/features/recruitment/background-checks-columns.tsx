import type { IDataTableColumn } from "@/components/common"
import { StatusPill } from "@/components/common"
import { formatDisplayDate } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  BGC_STATUS,
  getBgcGroupLabel,
  getBgcStatusLabel,
  getBgcStatusVariant,
} from "@/config/entities/recruitment.config"
import { i18n } from "@/i18n"
import type { SupportedLocale } from "@/i18n/i18n.constants"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { CheckCircle2, ChevronRight, Eye, MoreHorizontal, Play, XCircle } from "lucide-react"

/** Callbacks and permission flags passed to `useBackgroundChecksColumns`. */
export interface IUseBackgroundChecksColumnsOptions {
  onViewDetails: (bgc: IBackgroundCheck) => void
  onStart: (id: string) => void
  onComplete: (id: string, passed: boolean) => void
  canStart: boolean
  canComplete: boolean
  isStarting: boolean
  isCompleting: boolean
  lng?: SupportedLocale
}

/** Builds localized data-table column definitions for the recruitment background-check management list. */
export function getBackgroundChecksColumns({
  onViewDetails,
  onStart,
  onComplete,
  canStart,
  canComplete,
  isStarting,
  isCompleting,
  lng,
}: IUseBackgroundChecksColumnsOptions): IDataTableColumn<IBackgroundCheck>[] {
  const tOpts = lng ? { lng } : {}

  return [
    {
      id: "candidate",
      header: i18n.t("recruitment:candidatesKanban.backgroundChecks.columns.candidate", tOpts),
      minWidth: "240px",
      sticky: true,
      cell: (bgc) => (
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => {
            onViewDetails(bgc)
          }}
        >
          <div className="size-9  rounded-full bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
            <span className="text-xs font-semibold text-primary">
              {bgc.candidateName?.charAt(0)?.toUpperCase() ?? "?"}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-foreground text-sm group-hover:text-primary group-hover:underline transition-colors truncate">
              {bgc.candidateName}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-48">
              {bgc.candidateEmail}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "group",
      header: i18n.t("recruitment:candidatesKanban.backgroundChecks.columns.group", tOpts),
      minWidth: "140px",
      cell: (bgc) => (
        <Badge variant="outline" className="rounded-full text-[11px] font-normal">
          {getBgcGroupLabel(bgc.group)}
        </Badge>
      ),
    },
    {
      id: "verifiedBy",
      header: i18n.t("recruitment:candidatesKanban.backgroundChecks.columns.verifiedBy", tOpts),
      minWidth: "160px",
      cell: (bgc) => (
        <span className="text-sm text-foreground">
          {bgc.checkedBy?.fullName ||
            bgc.verifiedByName ||
            i18n.t("recruitment:candidatesKanban.backgroundChecks.columns.internalVerifier", tOpts)}
        </span>
      ),
    },
    {
      id: "status",
      header: i18n.t("recruitment:candidatesKanban.backgroundChecks.columns.status", tOpts),
      minWidth: "130px",
      cell: (bgc) => (
        <StatusPill
          label={getBgcStatusLabel(bgc.status)}
          variant={getBgcStatusVariant(bgc.status)}
        />
      ),
    },
    {
      id: "createdAt",
      header: i18n.t("recruitment:candidatesKanban.backgroundChecks.columns.createdAt", tOpts),
      minWidth: "120px",
      cell: (bgc) => (
        <span className="text-xs text-muted-foreground font-mono">
          {formatDisplayDate(bgc.createdAt)}
        </span>
      ),
    },
    {
      id: "completedAt",
      header: i18n.t("recruitment:candidatesKanban.backgroundChecks.columns.completedAt", tOpts),
      minWidth: "140px",
      cell: (bgc) => (
        <span className="text-xs text-muted-foreground font-mono">
          {bgc.completedAt ? formatDisplayDate(bgc.completedAt) : "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      minWidth: "90px",
      align: "right",
      cell: (bgc) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-8  text-muted-foreground hover:text-foreground"
            onClick={() => {
              onViewDetails(bgc)
            }}
          >
            <ChevronRight className="size-4 " />
          </Button>

          {(canStart || canComplete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8 ">
                  <MoreHorizontal className="size-4 " />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => {
                    onViewDetails(bgc)
                  }}
                >
                  <Eye className="mr-2 size-4 " />
                  {i18n.t(
                    "recruitment:candidatesKanban.backgroundChecks.actions.viewDetails",
                    tOpts,
                  )}
                </DropdownMenuItem>

                {bgc.status === BGC_STATUS.PENDING && canStart && (
                  <DropdownMenuItem
                    onClick={() => {
                      onStart(bgc.id)
                    }}
                    disabled={isStarting}
                  >
                    <Play className="mr-2 size-4 " />
                    {i18n.t(
                      "recruitment:candidatesKanban.backgroundChecks.actions.startCheck",
                      tOpts,
                    )}
                  </DropdownMenuItem>
                )}

                {bgc.status === BGC_STATUS.IN_PROGRESS && canComplete && (
                  <>
                    <DropdownMenuItem
                      onClick={() => {
                        onComplete(bgc.id, true)
                      }}
                      disabled={isCompleting}
                      className="text-emerald-600 dark:text-emerald-400"
                    >
                      <CheckCircle2 className="mr-2 size-4 " />
                      {i18n.t(
                        "recruitment:candidatesKanban.backgroundChecks.actions.markPassed",
                        tOpts,
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        onComplete(bgc.id, false)
                      }}
                      disabled={isCompleting}
                      className="text-rose-600 dark:text-rose-400"
                    >
                      <XCircle className="mr-2 size-4 " />
                      {i18n.t(
                        "recruitment:candidatesKanban.backgroundChecks.actions.markFailed",
                        tOpts,
                      )}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      ),
    },
  ]
}

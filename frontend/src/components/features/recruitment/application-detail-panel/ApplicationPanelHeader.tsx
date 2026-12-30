import { StatusPill } from "@/components/common/StatusPill"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { RECRUITMENT_SOURCE_LABELS } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentApplication } from "@/types/recruitment.types"

import { ExternalLink } from "lucide-react"
import { Link } from "react-router-dom"

/** Props contract for `ApplicationPanelHeader`. */
export interface IApplicationPanelHeaderProps {
  application: IRecruitmentApplication
}

/**
 * Renders the candidate avatar, contact metadata, pipeline stage badge, and
 * full-page detail link at the top of `ApplicationDetailPanel`.
 *
 * @param props - Loaded recruitment application entity (`IApplicationPanelHeaderProps`).
 */
export function ApplicationPanelHeader({ application }: IApplicationPanelHeaderProps) {
  const { t } = useLocale()
  const sourceLabel =
    (Reflect.get(RECRUITMENT_SOURCE_LABELS, application.source) as string | undefined) ??
    application.source

  return (
    <SheetHeader className="border-b border-border/40 px-6 py-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-xl border border-border/50 bg-primary/10 text-lg font-bold text-primary overflow-hidden">
            {application.candidate.avatarUrl ? (
              <img
                src={application.candidate.avatarUrl}
                alt={application.candidate.fullName}
                className="size-full object-cover"
              />
            ) : (
              application.candidate.fullName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="space-y-1">
            <SheetTitle className="text-lg font-bold">{application.candidate.fullName}</SheetTitle>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{application.candidate.email}</span>
              {application.candidate.phone && (
                <>
                  <span>•</span>
                  <span>{application.candidate.phone}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 rounded-full text-xs font-semibold"
            asChild
          >
            <Link to={`/recruitment/applications/${application.id}`}>
              <ExternalLink className="mr-1.5 size-3" />
              {t("recruitment:candidatesKanban.applicationPanel.header.viewDetails")}
            </Link>
          </Button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StatusPill
          label={
            application.pipelineStage?.name ??
            t("recruitment:candidatesKanban.applicationPanel.header.defaultStage")
          }
          variant="info"
        />
        <Badge variant="outline" className="rounded-full bg-secondary/50 font-medium">
          {sourceLabel}
        </Badge>
      </div>
    </SheetHeader>
  )
}

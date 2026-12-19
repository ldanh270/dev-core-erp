import { PageCard } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RECRUITMENT_SOURCE_LABELS } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentApplication } from "@/types/recruitment.types"

import { Building, ExternalLink, FileText, Link as LinkIcon, Mail, Phone } from "lucide-react"

interface IApplicationOverviewTabProps {
  application: IRecruitmentApplication
}

/**
 * Pure UI presentational tab presenting candidate contact details,
 * attached CV document, resume summary, and custom application form values.
 */
export function ApplicationOverviewTab({ application }: IApplicationOverviewTabProps) {
  const { t } = useLocale()
  const candidatePortfolioUrl = (application.candidate as { portfolioUrl?: string | null })
    .portfolioUrl
  const sourceLabel =
    (Reflect.get(RECRUITMENT_SOURCE_LABELS, application.source) as string | undefined) ??
    application.source

  return (
    <div className="space-y-6">
      {/* Profile Details Card */}
      <PageCard className="border border-border/60 p-6 transition-all duration-200 hover:border-primary/30 hover:shadow-md">
        <h3 className="mb-4 border-b border-border pb-2 text-base font-bold text-foreground">
          {t("recruitment:candidatesKanban.applicationDetail.overview.basicInfoTitle")}
        </h3>
        <div className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="flex justify-between rounded-lg border-b border-border/40 px-2 pb-2.5 pt-1 transition-colors hover:bg-muted/30">
            <span className="font-medium text-muted-foreground">
              {t("recruitment:candidatesKanban.applicationDetail.overview.fullName")}
            </span>
            <span className="font-bold text-foreground">{application.candidate.fullName}</span>
          </div>

          <div className="flex justify-between rounded-lg border-b border-border/40 px-2 pb-2.5 pt-1 transition-colors hover:bg-muted/30">
            <span className="font-medium text-muted-foreground">
              {t("recruitment:candidatesKanban.applicationDetail.overview.contactEmail")}
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-foreground">
              <Mail className="size-3.5 text-muted-foreground" />
              {application.candidate.email}
            </span>
          </div>

          <div className="flex justify-between rounded-lg border-b border-border/40 px-2 pb-2.5 pt-1 transition-colors hover:bg-muted/30">
            <span className="font-medium text-muted-foreground">
              {t("recruitment:candidatesKanban.applicationDetail.overview.phone")}
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-foreground">
              <Phone className="size-3.5 text-muted-foreground" />
              {application.candidate.phone ??
                t("recruitment:candidatesKanban.applicationDetail.overview.notProvided")}
            </span>
          </div>

          <div className="flex justify-between rounded-lg border-b border-border/40 px-2 pb-2.5 pt-1 transition-colors hover:bg-muted/30">
            <span className="font-medium text-muted-foreground">
              {t("recruitment:candidatesKanban.applicationDetail.overview.requisition")}
            </span>
            <span className="font-semibold text-foreground">
              {application.requisition?.title ?? "—"}
            </span>
          </div>

          <div className="flex justify-between rounded-lg border-b border-border/40 px-2 pb-2.5 pt-1 transition-colors hover:bg-muted/30">
            <span className="font-medium text-muted-foreground">
              {t("recruitment:candidatesKanban.applicationDetail.overview.department")}
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-foreground">
              <Building className="size-3.5 text-muted-foreground" />
              {application.requisition?.department ??
                t("recruitment:candidatesKanban.applicationDetail.overview.unknownDepartment")}
            </span>
          </div>

          <div className="flex justify-between rounded-lg border-b border-border/40 px-2 pb-2.5 pt-1 transition-colors hover:bg-muted/30">
            <span className="font-medium text-muted-foreground">
              {t("recruitment:candidatesKanban.applicationDetail.overview.source")}
            </span>
            <Badge
              variant="outline"
              className="rounded-full bg-secondary/60 text-[10px] font-semibold transition-colors hover:bg-secondary"
            >
              {sourceLabel}
            </Badge>
          </div>
        </div>
      </PageCard>

      {/* CV & Links Card */}
      <PageCard className="border border-border/60 p-6 transition-all duration-200 hover:border-primary/30 hover:shadow-md">
        <h3 className="mb-4 border-b border-border pb-2 text-base font-bold text-foreground">
          {t("recruitment:candidatesKanban.applicationDetail.overview.documentsTitle")}
        </h3>
        <div className="flex flex-wrap items-center gap-4">
          {application.candidate.cvUrl ? (
            <Button
              variant="outline"
              className="rounded-xl border-border transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/5 hover:shadow-md"
              asChild
            >
              <a href={application.candidate.cvUrl} target="_blank" rel="noreferrer">
                <FileText className="mr-2 size-4 text-primary" />
                {t("recruitment:candidatesKanban.applicationDetail.overview.viewDownloadCv")}
                <ExternalLink className="ml-2 size-3 text-muted-foreground" />
              </a>
            </Button>
          ) : (
            <span className="text-xs italic text-muted-foreground">
              {t("recruitment:candidatesKanban.applicationDetail.overview.noCvAttached")}
            </span>
          )}

          {candidatePortfolioUrl && (
            <Button
              variant="outline"
              className="rounded-xl border-border transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:bg-blue-50/50 hover:shadow-md dark:hover:bg-blue-950/20"
              asChild
            >
              <a href={candidatePortfolioUrl} target="_blank" rel="noreferrer">
                <LinkIcon className="mr-2 size-4 text-blue-500" />
                {t("recruitment:candidatesKanban.applicationDetail.overview.portfolio")}
                <ExternalLink className="ml-2 size-3 text-muted-foreground" />
              </a>
            </Button>
          )}
        </div>
      </PageCard>
    </div>
  )
}

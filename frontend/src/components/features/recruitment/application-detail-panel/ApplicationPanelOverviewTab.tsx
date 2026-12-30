import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentApplication } from "@/types/recruitment.types"

/** Props contract for `ApplicationPanelOverviewTab`. */
export interface IApplicationPanelOverviewTabProps {
  application: IRecruitmentApplication
}

/**
 * Renders the candidate application summary grid (position, requisition,
 * recruiter assignee, and CV link) inside `ApplicationDetailPanel`.
 *
 * @param props - Loaded recruitment application entity (`IApplicationPanelOverviewTabProps`).
 */
export function ApplicationPanelOverviewTab({ application }: IApplicationPanelOverviewTabProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">
        {t("recruitment:candidatesKanban.applicationPanel.overview.title")}
      </h3>
      <div className="grid gap-4 rounded-xl border border-border/50 bg-secondary/20 p-4 sm:grid-cols-2">
        <div>
          <span className="text-xs text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationPanel.overview.position")}
          </span>
          <p className="mt-0.5 text-sm font-medium">
            {application.requisition?.position?.name ??
              application.requisition?.positionLevel ??
              "—"}
          </p>
        </div>
        <div>
          <span className="text-xs text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationPanel.overview.requisition")}
          </span>
          <p className="mt-0.5 text-sm font-medium">{application.requisition?.title ?? "—"}</p>
        </div>
        <div>
          <span className="text-xs text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationPanel.overview.assignee")}
          </span>
          <p className="mt-0.5 text-sm font-medium">{application.assignedTo?.fullName ?? "—"}</p>
        </div>
        <div>
          <span className="text-xs text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationPanel.overview.cvLabel")}
          </span>
          <div className="mt-0.5">
            {application.candidate.cvUrl ? (
              <a
                href={application.candidate.cvUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-primary hover:underline"
              >
                {t("recruitment:candidatesKanban.applicationPanel.overview.viewCv")}
              </a>
            ) : (
              <span className="text-sm text-muted-foreground">
                {t("recruitment:candidatesKanban.applicationPanel.overview.noCv")}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

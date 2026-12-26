import {
  DataTablePage,
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
} from "@/components/common"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentApplication } from "@/types/recruitment.types"

import { useMemo } from "react"

import { Plus } from "lucide-react"

interface IJobPostingApplicantsTabProps {
  candidates: IRecruitmentApplication[]
  searchQuery: string
  onSearchChange: (value: string) => void
  onAddCandidate: () => void
}

/**
 * Tab listing applicants assigned to a specific job posting,
 * powered by the shared DataTablePage primitive.
 */
export function JobPostingApplicantsTab({
  candidates,
  searchQuery,
  onSearchChange,
  onAddCandidate,
}: IJobPostingApplicantsTabProps) {
  const { t } = useLocale()

  const columns = useMemo<IDataTableColumn<IRecruitmentApplication>[]>(
    () => [
      {
        id: "candidate",
        header: t("recruitment:postingsIntake.postingDetail.applicants.columns.candidate"),
        width: `${TABLE_COL_WIDTH.TITLE}px`,
        cell: (application) => (
          <div>
            <span className="font-medium text-foreground">{application.candidate.fullName}</span>
            <p className="mt-0.5 font-mono text-[10px] font-normal text-muted-foreground">
              #{application.id.substring(0, 6)}
            </p>
          </div>
        ),
      },
      {
        id: "contact",
        header: t("recruitment:postingsIntake.postingDetail.applicants.columns.contact"),
        width: `${TABLE_COL_WIDTH.CONTACT}px`,
        cell: (application) => (
          <div className="text-muted-foreground">
            <span>{application.candidate.email}</span>
            <p className="mt-0.5 text-xs">{application.candidate.phone ?? ""}</p>
          </div>
        ),
      },
      {
        id: "stage",
        header: t("recruitment:postingsIntake.postingDetail.applicants.columns.stage"),
        width: `${TABLE_COL_WIDTH.STATUS}px`,
        cell: (application) => (
          <StatusPill
            label={
              application.pipelineStage?.name ??
              t("recruitment:postingsIntake.postingDetail.applicants.defaultStage")
            }
            variant="info"
          />
        ),
      },
      {
        id: "assignee",
        header: t("recruitment:postingsIntake.postingDetail.applicants.columns.assignee"),
        width: `${TABLE_COL_WIDTH.EMPLOYEE}px`,
        className: "text-muted-foreground",
        cell: (application) =>
          application.assignedTo?.fullName ??
          t("recruitment:postingsIntake.postingDetail.applicants.unassigned"),
      },
    ],
    [t],
  )

  return (
    <DataTablePage<IRecruitmentApplication>
      variant="card"
      title=""
      search={{
        placeholder: t("recruitment:postingsIntake.postingDetail.applicants.searchPlaceholder"),
        value: searchQuery,
        onSearch: onSearchChange,
        onClear: () => {
          onSearchChange("")
        },
      }}
      toolbarActions={
        <Button className="rounded-full text-xs font-bold" onClick={onAddCandidate}>
          <Plus className="mr-1.5 size-3.5" />
          {t("recruitment:postingsIntake.postingDetail.applicants.addButton")}
        </Button>
      }
      columns={columns}
      data={candidates}
      keyExtractor={(application) => application.id}
      emptyState={{
        title: t("recruitment:postingsIntake.postingDetail.applicants.empty"),
      }}
    />
  )
}

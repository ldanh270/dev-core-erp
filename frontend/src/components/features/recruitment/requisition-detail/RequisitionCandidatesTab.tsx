import {
  DataTablePage,
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
} from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import type { IJobPosting, IKanbanApplication } from "@/types/recruitment.types"

import { useMemo } from "react"

interface IRequisitionCandidatesTabProps {
  applications: IKanbanApplication[]
  postings: IJobPosting[]
  search: string
  onSearchChange: (value: string) => void
  onSelectCandidate: (id: string) => void
}

/**
 * Tab presenting candidates linked to a job requisition,
 * powered by the shared DataTablePage primitive.
 */
export function RequisitionCandidatesTab({
  applications,
  postings,
  search,
  onSearchChange,
  onSelectCandidate,
}: IRequisitionCandidatesTabProps) {
  const { t } = useLocale()

  const columns = useMemo<IDataTableColumn<IKanbanApplication>[]>(
    () => [
      {
        id: "candidate",
        header: t("recruitment:coreDashboard.requisitionDetail.candidates.candidateCol"),
        width: `${TABLE_COL_WIDTH.TITLE}px`,
        cell: (application) => (
          <div>
            <span className="font-semibold text-foreground transition-colors group-hover:text-primary group-hover:underline">
              {application.candidate.fullName}
            </span>
            <p className="mt-0.5 font-mono text-[10px] font-normal text-muted-foreground">
              #{application.id.slice(0, 6)}
            </p>
          </div>
        ),
      },
      {
        id: "contact",
        header: t("recruitment:coreDashboard.requisitionDetail.candidates.contactCol"),
        width: `${TABLE_COL_WIDTH.CONTACT}px`,
        cell: (application) => (
          <div className="text-muted-foreground">
            <span>{application.candidate.email}</span>
            <p className="text-xs">{application.candidate.phone ?? ""}</p>
          </div>
        ),
      },
      {
        id: "posting",
        header: t("recruitment:coreDashboard.requisitionDetail.candidates.postingCol"),
        width: `${TABLE_COL_WIDTH.TYPE}px`,
        className: "text-xs text-muted-foreground",
        cell: (application) => {
          const posting = postings.find((p) => p.id === application.postingId)
          return (
            posting?.source ??
            t("recruitment:coreDashboard.requisitionDetail.candidates.defaultSource")
          )
        },
      },
      {
        id: "stage",
        header: t("recruitment:coreDashboard.requisitionDetail.candidates.stageCol"),
        width: `${TABLE_COL_WIDTH.STATUS}px`,
        cell: (application) => (
          <StatusPill
            label={
              application.pipelineStage?.name ??
              t("recruitment:coreDashboard.requisitionDetail.candidates.defaultStage")
            }
            variant="info"
          />
        ),
      },
    ],
    [postings, t],
  )

  return (
    <DataTablePage<IKanbanApplication>
      variant="card"
      title=""
      search={{
        placeholder: t("recruitment:coreDashboard.requisitionDetail.candidates.searchPlaceholder"),
        value: search,
        onSearch: onSearchChange,
        onClear: () => {
          onSearchChange("")
        },
      }}
      toolbarActions={
        <span className="text-xs text-muted-foreground">
          {t("recruitment:coreDashboard.requisitionDetail.candidates.count", {
            count: applications.length,
          })}
        </span>
      }
      columns={columns}
      data={applications}
      keyExtractor={(application) => application.id}
      onRowClick={(application) => {
        onSelectCandidate(application.id)
      }}
      emptyState={{
        title: t("recruitment:coreDashboard.requisitionDetail.candidates.empty"),
      }}
    />
  )
}

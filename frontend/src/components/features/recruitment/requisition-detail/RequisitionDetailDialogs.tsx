import { ApplicationDetailPanel } from "@/components/features/recruitment/ApplicationDetailPanel"
import { CreateJobPostingDialog } from "@/components/features/recruitment/CreateJobPostingDialog"
import { ViewJobPostingDialog } from "@/components/features/recruitment/ViewJobPostingDialog"
import type { IJobPosting, IJobRequisition } from "@/types/recruitment.types"

interface IRequisitionDetailDialogsProps {
  isPostingOpen: boolean
  onPostingOpenChange: (open: boolean) => void
  requisition: IJobRequisition
  requisitionId: string
  selectedPosting: IJobPosting | null
  setSelectedPosting: (posting: IJobPosting | null) => void
  selectedAppId: string | null
  setSelectedAppId: (id: string | null) => void
}

/**
 * Encapsulates modal dialogs and slide-over panels for requisition detail views,
 * including posting creation, posting details, and candidate application review.
 */
export function RequisitionDetailDialogs({
  isPostingOpen,
  onPostingOpenChange,
  requisition,
  requisitionId,
  selectedPosting,
  setSelectedPosting,
  selectedAppId,
  setSelectedAppId,
}: IRequisitionDetailDialogsProps) {
  return (
    <>
      <CreateJobPostingDialog
        open={isPostingOpen}
        onOpenChange={onPostingOpenChange}
        jobRequisitions={[requisition]}
        initialRequisitionId={requisitionId}
      />

      <ViewJobPostingDialog
        open={Boolean(selectedPosting)}
        onOpenChange={(open) => {
          if (!open) setSelectedPosting(null)
        }}
        posting={selectedPosting}
      />

      <ApplicationDetailPanel
        open={Boolean(selectedAppId)}
        onOpenChange={(open) => {
          if (!open) setSelectedAppId(null)
        }}
        applicationId={selectedAppId}
      />
    </>
  )
}

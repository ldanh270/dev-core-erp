import { RequisitionHiringProgressCard } from "@/components/features/recruitment/requisition-detail/overview/RequisitionHiringProgressCard"
import { RequisitionMetaInfoCard } from "@/components/features/recruitment/requisition-detail/overview/RequisitionMetaInfoCard"
import {
  type IStageWithCount,
  RequisitionPipelineDistributionCard,
} from "@/components/features/recruitment/requisition-detail/overview/RequisitionPipelineDistributionCard"
import { RequisitionStageBreakdownCard } from "@/components/features/recruitment/requisition-detail/overview/RequisitionStageBreakdownCard"
import { RECRUITMENT_APPLICATION_STATUS } from "@/config/entities/recruitment.config"
import type { IJobRequisition, IKanbanApplication } from "@/types/recruitment.types"

const CIRCUMFERENCE = 2 * Math.PI * 50

interface IRequisitionOverviewTabProps {
  requisition: IJobRequisition
  applications: IKanbanApplication[]
  stageCounts: IStageWithCount[]
}

/**
 * Pure UI presentational tab composing hiring metrics, SVG pipeline distribution donut chart,
 * stage breakdown table, and requisition metadata.
 */
export function RequisitionOverviewTab({
  requisition,
  applications,
  stageCounts,
}: IRequisitionOverviewTabProps) {
  const headcount = requisition.headcount || 1
  const hiredCount = applications.filter(
    (app) => app.status === RECRUITMENT_APPLICATION_STATUS.HIRED || app.pipelineStage?.isCompleted,
  ).length
  const completionRate = Math.min(100, Math.round((hiredCount / headcount) * 100))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-12 gap-6">
        <RequisitionHiringProgressCard
          headcount={headcount}
          hiredCount={hiredCount}
          completionRate={completionRate}
          circumference={CIRCUMFERENCE}
        />

        <RequisitionPipelineDistributionCard
          stageCounts={stageCounts}
          totalApplications={applications.length}
          circumference={CIRCUMFERENCE}
        />
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 space-y-6 xl:col-span-7">
          <RequisitionStageBreakdownCard
            stageCounts={stageCounts}
            totalApplications={applications.length}
          />
        </div>

        <div className="col-span-12 space-y-6 xl:col-span-5">
          <RequisitionMetaInfoCard requisition={requisition} />
        </div>
      </div>
    </div>
  )
}

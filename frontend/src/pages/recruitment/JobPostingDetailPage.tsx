import { DetailNotFound, PageCard, PageContainer } from "@/components/common"
import { StatusPill } from "@/components/common/StatusPill"
import { RecruitmentWorkspaceSkeleton } from "@/components/features/recruitment/RecruitmentWorkspaceSkeleton"
import { CreateCandidateDialog } from "@/components/features/recruitment/job-posting-detail/CreateCandidateDialog"
import { JobPostingApplicantsTab } from "@/components/features/recruitment/job-posting-detail/JobPostingApplicantsTab"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { POSTING_STATUS } from "@/config/entities/recruitment.config"
import { ROUTES } from "@/config/routes.config"
import { useJobPostingDetail } from "@/hooks/recruitment/use-job-posting-detail"
import { getPostingStatusLabel } from "@/hooks/recruitment/use-job-postings-management"
import { useLocale } from "@/hooks/use-locale"
import { formatDate, formatDateTime } from "@/utils/formatters"

import type { ReactNode } from "react"

import { Archive, ArrowLeft, ExternalLink, FileSpreadsheet, RefreshCw, Users } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

import KanbanPage from "./KanbanPage"

interface IMetricCardProps {
  icon: ReactNode
  label: string
  value: ReactNode
}

function Metric({ icon, label, value }: IMetricCardProps) {
  return (
    <PageCard className="flex items-center gap-3">
      <div className="rounded-full bg-primary/10 p-3 text-primary">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    </PageCard>
  )
}

function formatActivity(type: string) {
  return type.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
}

/**
 * Job posting detail workspace displaying overview metrics, applicant list,
 * Kanban pipeline, and activity feed. UI only; logic lives in `useJobPostingDetail`.
 */
export default function JobPostingDetailPage() {
  const { t, locale } = useLocale()
  const navigate = useNavigate()
  const {
    id,
    activeTab,
    tabs,
    posting,
    isLoading,
    isError,
    overview,
    stages,
    candidates,
    filteredCandidates,
    activities,
    invalidResponses,
    canSync,
    query,
    setQuery,
    isCreateOpen,
    setIsCreateOpen,
    isSyncPending,
    isArchivePending,
    handleTabChange,
    handleSync,
    handleArchive,
  } = useJobPostingDetail()

  return isLoading ? (
    <RecruitmentWorkspaceSkeleton />
  ) : isError || !posting ? (
    <DetailNotFound
      title={t("recruitment:postingsIntake.postingDetail.notFound.title")}
      description={t("recruitment:postingsIntake.postingDetail.notFound.description")}
      onBack={() => navigate(ROUTES.RECRUITMENT.REQUISITIONS)}
    />
  ) : (
    <PageContainer className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Button variant="ghost" className="h-8 rounded-full px-2 text-muted-foreground" asChild>
            <Link to={ROUTES.RECRUITMENT.JOB_POSTINGS}>
              <ArrowLeft className="mr-1.5 size-4 " />
              {t("recruitment:postingsIntake.postingDetail.header.backLabel")}
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {posting.requisition?.title ??
                t("recruitment:postingsIntake.postingDetail.header.fallbackTitle")}
            </h1>
            <StatusPill
              label={getPostingStatusLabel(posting.status, locale)}
              variant={posting.status === POSTING_STATUS.OPEN ? "success" : "neutral"}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {posting.requisition?.code} ·{" "}
            {posting.requisition?.department ||
              t("recruitment:postingsIntake.postingDetail.header.noDepartment")}{" "}
            · {t("recruitment:postingsIntake.postingDetail.header.workspaceSubtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {posting.postingUrl && (
            <Button variant="outline" className="rounded-full" asChild>
              <a href={posting.postingUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="mr-2 size-4 " />
                {t("recruitment:postingsIntake.postingActions.openForm")}
              </a>
            </Button>
          )}
          {canSync && (
            <Button className="rounded-full" onClick={handleSync} disabled={isSyncPending}>
              <RefreshCw className={`mr-2 size-4  ${isSyncPending ? "animate-spin" : ""}`} />
              {t("recruitment:postingsIntake.postingDetail.header.syncForm")}
            </Button>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="inline-flex rounded-full border border-border/40 bg-secondary p-1">
          {tabs.map(([value, label]) => (
            <TabsTrigger
              key={value}
              value={value}
              className="rounded-full px-5 py-2 text-xs font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 md:grid-cols-3">
            <Metric
              icon={<Users />}
              label={t("recruitment:postingsIntake.postingDetail.overview.applicantsLabel")}
              value={overview?.applicationTotal ?? candidates.length}
            />
            <Metric
              icon={<FileSpreadsheet />}
              label={t("recruitment:postingsIntake.postingDetail.overview.stagesLabel")}
              value={stages.length}
            />
            <Metric
              icon={<RefreshCw />}
              label={t("recruitment:postingsIntake.postingDetail.overview.lastSyncLabel")}
              value={
                posting.lastSyncedAt
                  ? formatDate(posting.lastSyncedAt)
                  : t("recruitment:postingsIntake.postingDetail.overview.neverSynced")
              }
            />
          </div>
          <PageCard className="mt-4">
            <h2 className="mb-4 font-semibold">
              {t("recruitment:postingsIntake.postingDetail.overview.progressTitle")}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {stages.map((stage) => (
                <div key={stage.id} className="rounded-xl border border-border/60 p-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="truncate text-xs font-semibold">{stage.name}</span>
                  </div>
                  <p className="mt-3 text-2xl font-bold">
                    {overview?.stageGroups.find((group) => group.pipelineStageId === stage.id)
                      ?._count._all ??
                      candidates.filter((application) => application.pipelineStage?.id === stage.id)
                        .length}
                  </p>
                </div>
              ))}
            </div>
          </PageCard>
        </TabsContent>

        <TabsContent value="applicants">
          <JobPostingApplicantsTab
            candidates={filteredCandidates}
            searchQuery={query}
            onSearchChange={(value) => {
              setQuery(value, { replace: true })
            }}
            onAddCandidate={() => {
              setIsCreateOpen(true)
            }}
          />
        </TabsContent>

        <TabsContent value="kanban">
          <KanbanPage postingId={id} embedded />
        </TabsContent>

        <TabsContent value="activity">
          <PageCard className="space-y-4">
            <div>
              <p className="font-semibold">
                {t("recruitment:postingsIntake.postingDetail.activity.title")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("recruitment:postingsIntake.postingDetail.activity.description")}
              </p>
            </div>
            {activities.map((activity) => (
              <div key={activity.id} className="border-b pb-3 text-sm last:border-0">
                <p className="font-medium">
                  {activity.actor?.fullName ??
                    t("recruitment:postingsIntake.postingDetail.activity.systemActor")}{" "}
                  · {formatActivity(activity.type)}
                </p>
                {activity.metadata && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {String(
                      activity.metadata.message ??
                        activity.metadata.name ??
                        activity.metadata.code ??
                        "",
                    )}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDateTime(activity.createdAt)}
                </p>
              </div>
            ))}
            {invalidResponses.length > 0 && (
              <div className="space-y-2 border-t pt-4">
                <p className="font-semibold">
                  {t("recruitment:postingsIntake.postingDetail.activity.syncErrorsTitle", {
                    count: invalidResponses.length,
                  })}
                </p>
                {invalidResponses.map((response) => (
                  <div
                    key={response.id}
                    className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs"
                  >
                    <p className="font-medium">
                      {response.errorMessage ??
                        t("recruitment:postingsIntake.postingDetail.activity.invalidFormData")}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {response.responseData?.email ??
                        response.responseData?.email_address ??
                        t("recruitment:postingsIntake.postingDetail.activity.noEmail")}
                    </p>
                  </div>
                ))}
              </div>
            )}
            {activities.length === 0 && invalidResponses.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {t("recruitment:postingsIntake.postingDetail.activity.empty")}
              </p>
            )}
            <Button
              variant="ghost"
              className="rounded-full text-destructive"
              isLoading={isArchivePending}
              onClick={() => {
                void handleArchive()
              }}
            >
              <Archive className="mr-2 size-4 " />
              {t("recruitment:postingsIntake.postingDetail.activity.archiveButton")}
            </Button>
          </PageCard>
        </TabsContent>
      </Tabs>
      <CreateCandidateDialog postingId={id} open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </PageContainer>
  )
}

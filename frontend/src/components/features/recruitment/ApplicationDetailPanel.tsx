import { StatusPill } from "@/components/common/StatusPill"
import { CreateOfferDialog } from "@/components/features/recruitment/CreateOfferDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  INTERVIEW_FORMAT_LABELS,
  INTERVIEW_RESULT_LABELS,
  RECRUITMENT_SOURCE_LABELS,
  getOfferStatusLabel,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { applicationApi, interviewApi } from "@/lib/api/recruitment.api"
import type {
  IApplicationNote,
  IInterviewRound,
  IKanbanApplication,
  IRecruitmentApplication,
  IRecruitmentOffer,
} from "@/types/recruitment.types"

import { useState } from "react"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { Calendar, ExternalLink, MapPin, Plus, Video } from "lucide-react"
import { Link } from "react-router-dom"

function ApplicationPanelHeader({ application }: { application: IRecruitmentApplication }) {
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

function ApplicationPanelOverviewTab({ application }: { application: IRecruitmentApplication }) {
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

function ApplicationPanelInterviewsTab({
  applicationId,
  interviews,
  isLoading,
  canManageInterviews,
}: {
  applicationId: string
  interviews: IInterviewRound[]
  isLoading: boolean
  canManageInterviews?: boolean
}) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          {t("recruitment:candidatesKanban.applicationPanel.interviews.title")}
        </h3>
        {canManageInterviews && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 rounded-full text-xs font-semibold"
            asChild
          >
            <Link
              to={`/recruitment/applications/${applicationId}?tab=interviews&createInterview=1`}
            >
              <Plus className="mr-1.5 size-3" />
              {t("recruitment:candidatesKanban.applicationPanel.interviews.addRound")}
            </Link>
          </Button>
        )}
      </div>

      {isLoading ? (
        <span className="text-sm text-muted-foreground">
          {t("recruitment:candidatesKanban.applicationPanel.interviews.loading")}
        </span>
      ) : interviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/50 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationPanel.interviews.empty")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {interviews.map((interview) => {
            const formatLabel =
              (Reflect.get(INTERVIEW_FORMAT_LABELS, interview.format) as string | undefined) ??
              interview.format
            const resultLabel = interview.result
              ? (Reflect.get(INTERVIEW_RESULT_LABELS, interview.result) as string | undefined)
              : undefined

            return (
              <div
                key={interview.id}
                className="rounded-xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="rounded-full bg-secondary/50">
                        {t("recruitment:candidatesKanban.applicationPanel.interviews.roundBadge", {
                          number: interview.roundNumber,
                        })}
                      </Badge>
                      <h4 className="font-semibold">{interview.title}</h4>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="size-3.5" />
                        <span>
                          {interview.scheduledAt
                            ? format(new Date(interview.scheduledAt), "HH:mm, dd/MM/yyyy")
                            : t(
                                "recruitment:candidatesKanban.applicationPanel.interviews.unscheduled",
                              )}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {interview.format === "VIDEO_CALL" ? (
                          <Video className="size-3.5" />
                        ) : (
                          <MapPin className="size-3.5" />
                        )}
                        <span>{formatLabel}</span>
                      </div>
                    </div>
                  </div>
                  <StatusPill
                    label={
                      interview.status === "COMPLETED"
                        ? (resultLabel ??
                          t(
                            "recruitment:candidatesKanban.applicationPanel.interviews.status.completedFallback",
                          ))
                        : interview.status === "SCHEDULED"
                          ? t(
                              "recruitment:candidatesKanban.applicationPanel.interviews.status.scheduled",
                            )
                          : interview.status === "CANCELLED"
                            ? t(
                                "recruitment:candidatesKanban.applicationPanel.interviews.status.cancelled",
                              )
                            : t(
                                "recruitment:candidatesKanban.applicationPanel.interviews.status.noShow",
                              )
                    }
                    variant={
                      interview.result === "PASS"
                        ? "success"
                        : interview.result === "FAIL" ||
                            interview.status === "CANCELLED" ||
                            interview.status === "NO_SHOW"
                          ? "danger"
                          : "neutral"
                    }
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ApplicationPanelOffersTab({
  offers,
  canManageInterviews,
  onOpenCreateOffer,
}: {
  offers: IRecruitmentOffer[]
  canManageInterviews?: boolean
  onOpenCreateOffer: () => void
}) {
  const { t, locale } = useLocale()
  const intlLocale = locale === "en" ? "en-US" : "vi-VN"

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          {t("recruitment:candidatesKanban.applicationPanel.offers.title")}
        </h3>
        {canManageInterviews && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 rounded-full text-xs font-semibold"
            onClick={onOpenCreateOffer}
          >
            <Plus className="mr-1.5 size-3" />
            {t("recruitment:candidatesKanban.applicationPanel.offers.createButton")}
          </Button>
        )}
      </div>

      {offers.length > 0 ? (
        <div className="space-y-3">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-xl border border-border/60 bg-card p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">
                  {offer.jobTitle ??
                    t("recruitment:candidatesKanban.applicationPanel.offers.offerFallback")}
                </span>
                <StatusPill
                  label={getOfferStatusLabel(offer.status)}
                  variant={offer.status === "ACCEPTED" ? "success" : "neutral"}
                />
              </div>
              <p className="text-xs font-semibold text-primary">
                {t("recruitment:candidatesKanban.applicationPanel.offers.salary", {
                  amount: Number(offer.offeredSalary).toLocaleString(intlLocale),
                  currency: offer.currency,
                })}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("recruitment:candidatesKanban.applicationPanel.offers.startDate", {
                  date: offer.startDate ? format(new Date(offer.startDate), "dd/MM/yyyy") : "—",
                })}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border/50 py-8 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationPanel.offers.empty")}
          </p>
          {canManageInterviews && (
            <Button
              size="sm"
              variant="outline"
              className="h-8 rounded-full text-xs font-semibold"
              onClick={onOpenCreateOffer}
            >
              <Plus className="mr-1.5 size-3" />
              {t("recruitment:candidatesKanban.applicationPanel.offers.createNowButton")}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

function ApplicationPanelNotesTab({ notes }: { notes: IApplicationNote[] }) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          {t("recruitment:candidatesKanban.applicationPanel.notes.title")}
        </h3>
      </div>
      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t("recruitment:candidatesKanban.applicationPanel.notes.empty")}
        </p>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <div key={note.id} className="rounded-xl border border-border/50 bg-secondary/10 p-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold">{note.addedBy.fullName}</p>
                <span className="text-[10px] text-muted-foreground">
                  {format(new Date(note.createdAt), "HH:mm dd/MM/yyyy")}
                </span>
              </div>
              <p className="mt-2 text-sm text-foreground">{note.note}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface IApplicationDetailPanelProps {
  applicationId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Slide-over sheet panel for quick inspection and updates of candidate applications,
 * including overview details, interview timelines, offers, and internal notes.
 */
export function ApplicationDetailPanel({
  applicationId,
  open,
  onOpenChange,
}: IApplicationDetailPanelProps) {
  const { t } = useLocale()
  const { hasPermission } = usePermission()
  const canManageInterviews = hasPermission("recruitment.create")

  const { data: application, isLoading } = useQuery({
    queryKey: ["recruitment", "application", applicationId],
    queryFn: () =>
      applicationId
        ? applicationApi.getOne(applicationId)
        : Promise.reject(new Error("No application ID")),
    enabled: Boolean(applicationId) && open,
  })

  const { data: interviews = [], isLoading: isLoadingInterviews } = useQuery({
    queryKey: ["recruitment", "application-interviews", applicationId],
    queryFn: () =>
      applicationId
        ? interviewApi.listByApplication(applicationId)
        : Promise.reject(new Error("No application ID")),
    enabled: Boolean(applicationId) && open,
  })

  const { data: notes = [] } = useQuery({
    queryKey: ["recruitment", "application-notes", applicationId],
    queryFn: () =>
      applicationId
        ? applicationApi.getNotes(applicationId)
        : Promise.reject(new Error("No application ID")),
    enabled: Boolean(applicationId) && open,
  })

  const [isOfferDialogOpen, setIsOfferDialogOpen] = useState(false)
  const queryClient = useQueryClient()

  return !application && !isLoading ? null : (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-xl md:max-w-2xl">
        {!application ? (
          <div className="flex h-full items-center justify-center">
            <span className="text-sm text-muted-foreground">
              {t("recruitment:candidatesKanban.applicationPanel.loading")}
            </span>
          </div>
        ) : (
          <>
            <ApplicationPanelHeader application={application} />

            <Tabs defaultValue="overview" className="flex flex-1 flex-col overflow-hidden">
              <div className="border-b border-border/40 px-6">
                <TabsList className="h-auto bg-transparent p-0">
                  <TabsTrigger
                    value="overview"
                    className="rounded-none border-b-2 border-transparent px-4 py-3 text-xs font-semibold data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >
                    {t("recruitment:candidatesKanban.applicationPanel.tabs.overview")}
                  </TabsTrigger>
                  <TabsTrigger
                    value="interviews"
                    className="rounded-none border-b-2 border-transparent px-4 py-3 text-xs font-semibold data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >
                    {t("recruitment:candidatesKanban.applicationPanel.tabs.interviews", {
                      count: interviews.length,
                    })}
                  </TabsTrigger>
                  <TabsTrigger
                    value="offers"
                    className="rounded-none border-b-2 border-transparent px-4 py-3 text-xs font-semibold data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >
                    {t("recruitment:candidatesKanban.applicationPanel.tabs.offers", {
                      count: application.offers?.length ?? 0,
                    })}
                  </TabsTrigger>
                  <TabsTrigger
                    value="notes"
                    className="rounded-none border-b-2 border-transparent px-4 py-3 text-xs font-semibold data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >
                    {t("recruitment:candidatesKanban.applicationPanel.tabs.notes", {
                      count: notes.length,
                    })}
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full">
                  <div className="p-6">
                    <TabsContent value="overview" className="m-0 focus-visible:outline-none">
                      <ApplicationPanelOverviewTab application={application} />
                    </TabsContent>

                    <TabsContent value="interviews" className="m-0 focus-visible:outline-none">
                      <ApplicationPanelInterviewsTab
                        applicationId={application.id}
                        interviews={interviews}
                        isLoading={isLoadingInterviews}
                        canManageInterviews={canManageInterviews}
                      />
                    </TabsContent>

                    <TabsContent value="offers" className="m-0 focus-visible:outline-none">
                      <ApplicationPanelOffersTab
                        offers={application.offers ?? []}
                        canManageInterviews={canManageInterviews}
                        onOpenCreateOffer={() => {
                          setIsOfferDialogOpen(true)
                        }}
                      />
                    </TabsContent>

                    <TabsContent value="notes" className="m-0 focus-visible:outline-none">
                      <ApplicationPanelNotesTab notes={notes} />
                    </TabsContent>
                  </div>
                </ScrollArea>
              </div>
            </Tabs>

            {isOfferDialogOpen && (
              <CreateOfferDialog
                open={isOfferDialogOpen}
                onOpenChange={setIsOfferDialogOpen}
                applications={[application as unknown as IKanbanApplication]}
                defaultApplicationId={application.id}
                onCreated={() => {
                  void queryClient.invalidateQueries({
                    queryKey: ["recruitment", "application", application.id],
                  })
                }}
              />
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

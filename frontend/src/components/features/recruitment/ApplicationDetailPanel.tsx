import { CreateOfferDialog } from "@/components/features/recruitment/CreateOfferDialog"
import { ApplicationPanelHeader } from "@/components/features/recruitment/application-detail-panel/ApplicationPanelHeader"
import { ApplicationPanelInterviewsTab } from "@/components/features/recruitment/application-detail-panel/ApplicationPanelInterviewsTab"
import { ApplicationPanelNotesTab } from "@/components/features/recruitment/application-detail-panel/ApplicationPanelNotesTab"
import { ApplicationPanelOffersTab } from "@/components/features/recruitment/application-detail-panel/ApplicationPanelOffersTab"
import { ApplicationPanelOverviewTab } from "@/components/features/recruitment/application-detail-panel/ApplicationPanelOverviewTab"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useApplicationDetailPanel } from "@/hooks/recruitment/use-application-detail-panel"
import type { IKanbanApplication } from "@/types/recruitment.types"

/** Props contract for `ApplicationDetailPanel`. */
export interface IApplicationDetailPanelProps {
  applicationId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Renders the slide-over quick-inspection sheet for candidate applications,
 * composing header, overview, interviews, offers, notes, and the create-offer dialog.
 * Queries and dialog state live in `useApplicationDetailPanel`.
 *
 * @param props - Target application ID, visibility state, and open change handler (`IApplicationDetailPanelProps`).
 */
export function ApplicationDetailPanel({
  applicationId,
  open,
  onOpenChange,
}: IApplicationDetailPanelProps) {
  const {
    t,
    application,
    isLoading,
    interviews,
    isLoadingInterviews,
    notes,
    canManageInterviews,
    isOfferDialogOpen,
    setIsOfferDialogOpen,
    handleOfferCreated,
  } = useApplicationDetailPanel({ applicationId, open })

  if (!application && !isLoading) return null

  return (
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
                onCreated={handleOfferCreated}
              />
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

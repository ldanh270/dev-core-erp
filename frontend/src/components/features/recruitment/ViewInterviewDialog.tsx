import { AppDrawer } from "@/components/common/AppDrawer"
import { InterviewDetailContent } from "@/components/features/recruitment/InterviewDetailContent"
import { InterviewDetailTitle } from "@/components/features/recruitment/InterviewDetailTitle"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { IInterviewRound } from "@/types/recruitment.types"

interface IViewInterviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  interview: IInterviewRound | null
}

/** Standalone drawer wrapper displaying an interview round for non-table views. */
export function ViewInterviewDialog({ open, onOpenChange, interview }: IViewInterviewDialogProps) {
  const { t } = useLocale()

  return !interview ? null : (
    <AppDrawer
      isOpen={open}
      onClose={() => {
        onOpenChange(false)
      }}
      title={<InterviewDetailTitle interview={interview} />}
      widthClassName="w-full sm:max-w-lg"
      contentClassName="p-modal-body"
      footerActions={
        <Button
          variant="outline"
          onClick={() => {
            onOpenChange(false)
          }}
        >
          {t("recruitment:interviewsOffers.common.close")}
        </Button>
      }
    >
      <InterviewDetailContent interview={interview} />
    </AppDrawer>
  )
}

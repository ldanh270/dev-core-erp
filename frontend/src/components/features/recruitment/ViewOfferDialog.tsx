import { AppDrawer } from "@/components/common/AppDrawer"
import { OfferDetailContent } from "@/components/features/recruitment/OfferDetailContent"
import { OfferDetailTitle } from "@/components/features/recruitment/OfferDetailTitle"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentOffer } from "@/types/recruitment.types"

interface IViewOfferDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  offer: IRecruitmentOffer | null
}

/** Standalone drawer wrapper displaying a recruitment offer for non-table views. */
export function ViewOfferDialog({ open, onOpenChange, offer }: IViewOfferDialogProps) {
  const { t } = useLocale()

  return !offer ? null : (
    <AppDrawer
      isOpen={open}
      onClose={() => {
        onOpenChange(false)
      }}
      title={<OfferDetailTitle offer={offer} />}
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
      <OfferDetailContent offer={offer} />
    </AppDrawer>
  )
}

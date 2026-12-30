import { AppDrawer } from "@/components/common/AppDrawer"
import { BackgroundCheckDetailContent } from "@/components/features/recruitment/BackgroundCheckDetailContent"
import { BackgroundCheckDetailTitle } from "@/components/features/recruitment/BackgroundCheckDetailTitle"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { IBackgroundCheck } from "@/types/recruitment.types"

interface IViewBackgroundCheckDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  backgroundCheck: IBackgroundCheck | null
}

/** Standalone drawer wrapper displaying a background check record for non-table views. */
export function ViewBackgroundCheckDialog({
  open,
  onOpenChange,
  backgroundCheck,
}: IViewBackgroundCheckDialogProps) {
  const { t } = useLocale()

  return !backgroundCheck ? null : (
    <AppDrawer
      isOpen={open}
      onClose={() => {
        onOpenChange(false)
      }}
      title={<BackgroundCheckDetailTitle backgroundCheck={backgroundCheck} />}
      widthClassName="w-full sm:max-w-lg"
      contentClassName="p-modal-body"
      footerActions={
        <Button
          variant="outline"
          onClick={() => {
            onOpenChange(false)
          }}
        >
          {t("recruitment:candidatesKanban.backgroundChecks.detail.close")}
        </Button>
      }
    >
      <BackgroundCheckDetailContent backgroundCheck={backgroundCheck} />
    </AppDrawer>
  )
}

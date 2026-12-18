import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { Plus } from "lucide-react"

export interface IRequisitionCreatePostingButtonProps {
  canManagePosting: boolean
  onClick: () => void
}

/**
 * Presenter action button triggering the Create Job Posting dialog.
 */
export function RequisitionCreatePostingButton({
  canManagePosting,
  onClick,
}: IRequisitionCreatePostingButtonProps) {
  const { t } = useLocale()

  return (
    <Button className="rounded-full font-semibold" onClick={onClick} disabled={!canManagePosting}>
      <Plus className="mr-2 size-4" />
      {t("recruitment:coreDashboard.requisitionDetail.createPostingButton")}
    </Button>
  )
}

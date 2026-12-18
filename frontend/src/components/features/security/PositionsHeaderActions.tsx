import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { Plus } from "lucide-react"

/**
 * Props for PositionsHeaderActions component.
 */
export interface IPositionsHeaderActionsProps {
  onOpenCreate: () => void
}

/**
 * Presenter component rendering the creation trigger button in PositionsManagement header.
 */
export function PositionsHeaderActions({ onOpenCreate }: IPositionsHeaderActionsProps) {
  const { t } = useLocale()

  return (
    <Button
      onClick={onOpenCreate}
      size="default"
      className="rounded-full shadow-xs gap-2 font-semibold"
    >
      <Plus className="size-4" />
      {t("security:accessLogs.positions.addNew")}
    </Button>
  )
}

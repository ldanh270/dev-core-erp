import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"

import { useCallback, useState } from "react"

/** Configuration parameters accepted by `useCustomAllowanceModal`. */
export interface IUseCustomAllowanceModalParams {
  onOpenChange: (open: boolean) => void
  onAddAllowanceOption: (name: string) => void
}

/**
 * Encapsulates input state, validation, toast confirmation, and close handling
 * for `CustomAllowanceModal`.
 *
 * @param params - Visibility callback and parent allowance-option registration callback.
 * @returns Input value/setter and memoized create/close handlers.
 */
export function useCustomAllowanceModal({
  onOpenChange,
  onAddAllowanceOption,
}: IUseCustomAllowanceModalParams) {
  const { t } = useLocale()
  const [newAllowanceName, setNewAllowanceName] = useState("")

  const handleClose = useCallback(() => {
    onOpenChange(false)
  }, [onOpenChange])

  const handleCreateCustomAllowance = useCallback(() => {
    const trimmedName = newAllowanceName.trim()
    if (!trimmedName) return
    onAddAllowanceOption(trimmedName)
    setNewAllowanceName("")
    onOpenChange(false)
    toast.success(
      t("employees:contractsInsurance.customAllowanceModal.addedToast", { name: trimmedName }),
    )
  }, [newAllowanceName, onAddAllowanceOption, onOpenChange, t])

  return {
    newAllowanceName,
    setNewAllowanceName,
    handleClose,
    handleCreateCustomAllowance,
  }
}

import { useLocale } from "@/hooks/use-locale"

import { useCallback, useMemo, useState } from "react"

/** Sentinel Select value triggering the custom allowance creation dialog. */
export const ADD_NEW_ALLOWANCE_SENTINEL = "__ADD_NEW__"

/** Single editable allowance entry rendered in `ContractAllowanceSection`. */
export interface IAllowanceRow {
  id: string
  type: string
  value: number
}

/**
 * Encapsulates accordion state, localized default + user-defined allowance options,
 * and custom allowance dialog controls for `ContractAllowanceSection`.
 *
 * @returns Expansion state, combined allowance options, modal controls, and option registration handler.
 */
export function useContractAllowanceSection() {
  const { t } = useLocale()
  const [isOpen, setIsOpen] = useState(true)
  const [customAllowanceOptions, setCustomAllowanceOptions] = useState<string[]>([])
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false)

  const allowanceOptions = useMemo(() => {
    const defaultOptions = [
      t("employees:contractsInsurance.allowanceSection.defaults.fuel"),
      t("employees:contractsInsurance.allowanceSection.defaults.entertainment"),
      t("employees:contractsInsurance.allowanceSection.defaults.parking"),
      t("employees:contractsInsurance.allowanceSection.defaults.lunch"),
      t("employees:contractsInsurance.allowanceSection.defaults.phone"),
      t("employees:contractsInsurance.allowanceSection.defaults.uniform"),
    ]
    return Array.from(new Set([...defaultOptions, ...customAllowanceOptions]))
  }, [customAllowanceOptions, t])

  const toggleOpen = useCallback(() => {
    setIsOpen((prev) => !prev)
  }, [])

  const openCustomModal = useCallback(() => {
    setIsCustomModalOpen(true)
  }, [])

  const handleAddAllowanceOption = useCallback(
    (name: string) => {
      if (!allowanceOptions.includes(name)) {
        setCustomAllowanceOptions((prev) => [...prev, name])
      }
    },
    [allowanceOptions],
  )

  return {
    isOpen,
    toggleOpen,
    isCustomModalOpen,
    setIsCustomModalOpen,
    openCustomModal,
    allowanceOptions,
    handleAddAllowanceOption,
  }
}

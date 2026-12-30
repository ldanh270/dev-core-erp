import type { ContractType } from "@/config/entities/employee-contract.config"
import {
  useCreateContract,
  useRenewContract,
  useTerminateContract,
  useUpdateContract,
} from "@/hooks/employee-contract/use-contracts"
import { useLocale } from "@/hooks/use-locale"
import { i18n } from "@/i18n"
import type { IContract } from "@/types/employee-contract.types"

import { type FormEvent, useCallback, useEffect, useState } from "react"

/** Supported workflow modes for `ContractModal`. */
export type ContractModalMode = "create" | "edit" | "renew" | "terminate"

/** Configuration parameters accepted by `useContractModal`. */
export interface IUseContractModalParams {
  isOpen: boolean
  onClose: () => void
  employeeId: string
  mode: ContractModalMode
  contract?: IContract | null
}

/**
 * Generates a collision-resistant default labor contract number formatted as `HD-YYYYMMDD-XXXX`.
 *
 * @returns Generated contract code using CSPRNG digits for the 4-digit suffix.
 */
function generateDefaultContractNumber(): string {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "")
  const randomSuffix = 1000 + (window.crypto.getRandomValues(new Uint32Array(1))[0] % 9000)
  return `HD-${dateStr}-${randomSuffix}`
}

/**
 * Encapsulates contract modal field state, mode-aware seeding on open, localized labels,
 * and create/edit/renew/terminate mutation dispatch for `ContractModal`.
 *
 * @param params - Open state, target employee/contract context, mode, and close callback.
 * @returns Controlled form field states/setters, pending status, localized modal copy, and handlers.
 */
export function useContractModal({
  isOpen,
  onClose,
  employeeId,
  mode,
  contract,
}: IUseContractModalParams) {
  const { t } = useLocale()
  const createMutation = useCreateContract()
  const updateMutation = useUpdateContract()
  const terminateMutation = useTerminateContract()
  const renewMutation = useRenewContract()

  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    terminateMutation.isPending ||
    renewMutation.isPending

  const [contractType, setContractType] = useState<ContractType>("DEFINITE")
  const [contractNumber, setContractNumber] = useState("")
  const [title, setTitle] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [trialEndDate, setTrialEndDate] = useState("")
  const [salary, setSalary] = useState("")
  const [probationSalary, setProbationSalary] = useState("")
  const [note, setNote] = useState("")
  const [terminationReason, setTerminationReason] = useState("")
  const [terminationDate, setTerminationDate] = useState("")

  useEffect(() => {
    if (!isOpen) return

    if (mode === "create") {
      setContractType("DEFINITE")
      setContractNumber(generateDefaultContractNumber())
      setTitle(i18n.t("employees:contractsInsurance.modal.defaultTitle"))
      setStartDate(new Date().toISOString().slice(0, 10))
      setEndDate("")
      setTrialEndDate("")
      setSalary("")
      setProbationSalary("")
      setNote("")
      setTerminationReason("")
      setTerminationDate("")
    } else if (mode === "renew" && contract) {
      setContractType(contract.contractType)
      setContractNumber(generateDefaultContractNumber())
      setTitle(
        i18n.t("employees:contractsInsurance.modal.renewTitlePrefix", {
          title: contract.title || i18n.t("employees:contractsInsurance.modal.defaultTitle"),
        }),
      )
      setStartDate(
        contract.endDate
          ? new Date(contract.endDate).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
      )
      setEndDate("")
      setTrialEndDate("")
      setSalary(String(contract.salary || ""))
      setProbationSalary(String(contract.probationSalary || ""))
      setNote(
        i18n.t("employees:contractsInsurance.modal.renewNote", {
          contractNumber: contract.contractNumber,
        }),
      )
    } else if (contract) {
      setContractType(contract.contractType)
      setContractNumber(contract.contractNumber)
      setTitle(contract.title || "")
      setStartDate(
        contract.startDate ? new Date(contract.startDate).toISOString().slice(0, 10) : "",
      )
      setEndDate(contract.endDate ? new Date(contract.endDate).toISOString().slice(0, 10) : "")
      setTrialEndDate(
        contract.trialEndDate ? new Date(contract.trialEndDate).toISOString().slice(0, 10) : "",
      )
      setSalary(String(contract.salary || ""))
      setProbationSalary(String(contract.probationSalary || ""))
      setNote(contract.note || "")
      setTerminationReason("")
      setTerminationDate(new Date().toISOString().slice(0, 10))
    }
  }, [isOpen, mode, contract])

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) onClose()
    },
    [onClose],
  )

  const handleSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault()

      if (mode === "terminate") {
        if (!contract?.id || !terminationReason) return
        await terminateMutation.mutateAsync({
          id: contract.id,
          data: {
            terminationReason,
            terminationDate: terminationDate || new Date().toISOString(),
          },
        })
        onClose()
        return
      }

      const payload = {
        employeeId,
        contractType,
        contractNumber,
        title: title || undefined,
        startDate,
        endDate: endDate || undefined,
        trialEndDate: trialEndDate || undefined,
        salary: Number(salary) || 0,
        probationSalary: probationSalary ? Number(probationSalary) : undefined,
        note: note || undefined,
      }

      if (mode === "create") {
        await createMutation.mutateAsync(payload)
      } else if (mode === "edit" && contract?.id) {
        await updateMutation.mutateAsync({
          id: contract.id,
          data: {
            contractType,
            contractNumber,
            title: title || undefined,
            startDate,
            endDate: endDate || undefined,
            trialEndDate: trialEndDate || undefined,
            salary: Number(salary) || 0,
            probationSalary: probationSalary ? Number(probationSalary) : undefined,
            note: note || undefined,
          },
        })
      } else if (mode === "renew" && contract?.id) {
        await renewMutation.mutateAsync({
          id: contract.id,
          data: {
            newContract: payload,
          },
        })
      }

      onClose()
    },
    [
      contract,
      contractNumber,
      contractType,
      createMutation,
      employeeId,
      endDate,
      mode,
      note,
      onClose,
      probationSalary,
      renewMutation,
      salary,
      startDate,
      terminateMutation,
      terminationDate,
      terminationReason,
      title,
      trialEndDate,
      updateMutation,
    ],
  )

  const titleText =
    mode === "create"
      ? t("employees:contractsInsurance.modal.titles.create")
      : mode === "edit"
        ? t("employees:contractsInsurance.modal.titles.edit")
        : mode === "renew"
          ? t("employees:contractsInsurance.modal.titles.renew")
          : t("employees:contractsInsurance.modal.titles.terminate")

  const descriptionText =
    mode === "terminate"
      ? t("employees:contractsInsurance.modal.descriptions.terminate", {
          contractNumber: contract?.contractNumber ?? "",
        })
      : t("employees:contractsInsurance.modal.descriptions.default")

  const submitLabel = isPending
    ? t("employees:contractsInsurance.modal.actions.saving")
    : mode === "terminate"
      ? t("employees:contractsInsurance.modal.actions.confirmTerminate")
      : mode === "renew"
        ? t("employees:contractsInsurance.modal.actions.renew")
        : mode === "edit"
          ? t("employees:contractsInsurance.modal.actions.update")
          : t("employees:contractsInsurance.modal.actions.create")

  return {
    contractType,
    setContractType,
    contractNumber,
    setContractNumber,
    title,
    setTitle,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    trialEndDate,
    setTrialEndDate,
    salary,
    setSalary,
    probationSalary,
    setProbationSalary,
    note,
    setNote,
    terminationReason,
    setTerminationReason,
    terminationDate,
    setTerminationDate,
    isPending,
    titleText,
    descriptionText,
    submitLabel,
    handleOpenChange,
    handleSubmit,
  }
}

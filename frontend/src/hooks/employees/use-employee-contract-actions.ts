import { useConfirm } from "@/components/common"
import type { ContractModalMode } from "@/components/features/employee-contract/ContractModal"
import { useUpdateContract } from "@/hooks/employee-contract/use-contracts"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IContract } from "@/types/employee-contract.types"

import { useState } from "react"

/**
 * Encapsulates modal dialog controls and mutation actions for employee contracts.
 * Provides handlers for contract creation, editing, renewal, termination, and formal signing.
 *
 * @returns State and event handlers for employee contract actions
 */
export function useEmployeeContractActions() {
  const { t } = useLocale()
  const [isContractModalOpen, setIsContractModalOpen] = useState(false)
  const [contractModalMode, setContractModalMode] = useState<ContractModalMode>("create")
  const [selectedContract, setSelectedContract] = useState<IContract | null>(null)

  const confirm = useConfirm()
  const updateMutation = useUpdateContract()

  const handleCreateContract = () => {
    setContractModalMode("create")
    setSelectedContract(null)
    setIsContractModalOpen(true)
  }

  const handleEditContract = (contract: IContract) => {
    setSelectedContract(contract)
    setContractModalMode("edit")
    setIsContractModalOpen(true)
  }

  const handleRenewContract = (contract: IContract) => {
    setSelectedContract(contract)
    setContractModalMode("renew")
    setIsContractModalOpen(true)
  }

  const handleTerminateContract = (contract: IContract) => {
    setSelectedContract(contract)
    setContractModalMode("terminate")
    setIsContractModalOpen(true)
  }

  const handleSignContract = async (contract: IContract) => {
    const isConfirmed = await confirm({
      title: t("employees:directoryWizard.detailsDrawer.contracts.signConfirmTitle"),
      description: t("employees:directoryWizard.detailsDrawer.contracts.signConfirmDescription", {
        contractNumber: contract.contractNumber,
      }),
    })

    if (!isConfirmed) return

    const toastId = toast.loading(
      t("employees:directoryWizard.detailsDrawer.contracts.signingToast"),
    )
    try {
      await updateMutation.mutateAsync({
        id: contract.id,
        data: {
          status: "ACTIVE",
          signedDate: new Date().toISOString().slice(0, 10),
        },
      })
      toast.dismiss(toastId)
    } catch (_error) {
      toast.dismiss(toastId)
    }
  }

  const handleCloseModal = () => {
    setIsContractModalOpen(false)
  }

  return {
    isContractModalOpen,
    contractModalMode,
    selectedContract,
    handleCreateContract,
    handleEditContract,
    handleRenewContract,
    handleTerminateContract,
    handleSignContract,
    handleCloseModal,
  }
}

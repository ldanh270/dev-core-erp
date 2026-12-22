import type { ContractModalMode } from "@/components/features/employee-contract/ContractModal"
import {
  CONTRACT_STATUS,
  CONTRACT_STATUS_LABELS,
  type ContractStatus,
} from "@/config/entities/employee-contract.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useContracts, useUpdateContract } from "@/hooks/employee-contract/use-contracts"
import { useLocale } from "@/hooks/use-locale"
import { i18n } from "@/i18n"
import { toast } from "@/lib/toast"
import type { IContract } from "@/types/employee-contract.types"

import { useCallback, useMemo, useState } from "react"

import { useSearchParams } from "react-router-dom"

export const CONTRACT_STATUS_TABS: { id: ContractStatus | "all"; label: string }[] = [
  {
    id: "all",
    get label(): string {
      return i18n.t("employees:contractsInsurance.tabs.all")
    },
  },
  {
    id: CONTRACT_STATUS.ACTIVE,
    get label(): string {
      return CONTRACT_STATUS_LABELS.ACTIVE
    },
  },
  {
    id: CONTRACT_STATUS.PENDING_SIGNATURE,
    get label(): string {
      return CONTRACT_STATUS_LABELS.PENDING_SIGNATURE
    },
  },
  {
    id: CONTRACT_STATUS.DRAFT,
    get label(): string {
      return CONTRACT_STATUS_LABELS.DRAFT
    },
  },
  {
    id: CONTRACT_STATUS.EXPIRED,
    get label(): string {
      return CONTRACT_STATUS_LABELS.EXPIRED
    },
  },
  {
    id: CONTRACT_STATUS.TERMINATED,
    get label(): string {
      return CONTRACT_STATUS_LABELS.TERMINATED
    },
  },
]

const EMPTY_CONTRACTS: IContract[] = []

/**
 * Custom hook to encapsulate ContractsPage state, URL search sync, tabs, and mutations.
 * Adheres strictly to Single Responsibility Principle (SRP).
 *
 * @returns Filtered and paginated contract state, tab indicators, and modal action handlers
 */
export function useContractsManagement() {
  const { t } = useLocale()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get("page")) || 1
  const limit = Number(searchParams.get("limit")) || SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT
  const activeTab = (searchParams.get("status") as ContractStatus | "all") || "all"
  const searchTerm = searchParams.get("search") || ""

  const [modalMode, setModalMode] = useState<ContractModalMode | null>(null)
  const [selectedContract, setSelectedContract] = useState<IContract | null>(null)

  // Query contracts with active tab filter
  const {
    data: contractsResponse,
    isLoading,
    isFetching,
  } = useContracts(activeTab !== "all" ? { status: activeTab, limit: 100 } : { limit: 100 })
  const contracts = contractsResponse?.data ?? EMPTY_CONTRACTS
  const updateMutation = useUpdateContract()

  // URL search params sync handlers
  const handleTabChange = useCallback(
    (tabId: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (tabId === "all") {
          next.delete("status")
        } else {
          next.set("status", tabId)
        }
        next.set("page", "1")
        return next
      })
    },
    [setSearchParams],
  )

  const handleSearch = useCallback(
    (keyword: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (keyword.trim()) {
          next.set("search", keyword.trim())
        } else {
          next.delete("search")
        }
        next.set("page", "1")
        return next
      })
    },
    [setSearchParams],
  )

  const handlePageChange = useCallback(
    (nextPage: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set("page", String(nextPage))
        return next
      })
    },
    [setSearchParams],
  )

  const handleLimitChange = useCallback(
    (nextLimit: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set("limit", String(nextLimit))
        next.set("page", "1")
        return next
      })
    },
    [setSearchParams],
  )

  // Modal action handlers
  const handleEdit = useCallback((contract: IContract) => {
    setSelectedContract(contract)
    setModalMode("edit")
  }, [])

  const handleRenew = useCallback((contract: IContract) => {
    setSelectedContract(contract)
    setModalMode("renew")
  }, [])

  const handleTerminate = useCallback((contract: IContract) => {
    setSelectedContract(contract)
    setModalMode("terminate")
  }, [])

  const handleCloseModal = useCallback(() => {
    setModalMode(null)
    setSelectedContract(null)
  }, [])

  // Formal contract signing flow
  const handleSignContract = useCallback(
    async (
      contract: IContract,
      confirmFn: (opts: { title: string; description: string }) => Promise<boolean>,
    ) => {
      const isConfirmed = await confirmFn({
        title: t("employees:contractsInsurance.signConfirm.title"),
        description: t("employees:contractsInsurance.signConfirm.description", {
          contractNumber: contract.contractNumber,
        }),
      })

      if (!isConfirmed) return

      const toastId = toast.loading(t("employees:contractsInsurance.signConfirm.loadingToast"))
      try {
        await updateMutation.mutateAsync({
          id: contract.id,
          data: {
            status: CONTRACT_STATUS.ACTIVE,
            signedDate: new Date().toISOString().slice(0, 10),
          },
        })
        toast.dismiss(toastId)
      } catch (_error) {
        toast.dismiss(toastId)
      }
    },
    [t, updateMutation],
  )

  // Search keyword filtering and pagination calculations
  const filteredContracts = useMemo(() => {
    if (!searchTerm) return contracts
    const term = searchTerm.toLowerCase()
    return contracts.filter(
      (c) =>
        c.contractNumber.toLowerCase().includes(term) ||
        (c.title && c.title.toLowerCase().includes(term)),
    )
  }, [contracts, searchTerm])

  const pagedContracts = useMemo(
    () => filteredContracts.slice((page - 1) * limit, page * limit),
    [filteredContracts, page, limit],
  )
  const totalPages = Math.ceil(filteredContracts.length / limit) || 1

  const getTabCount = useCallback(
    (tabId: ContractStatus | "all") => {
      const stats = contractsResponse?.stats
      if (!stats) return 0
      switch (tabId) {
        case "all":
          return stats.total
        case CONTRACT_STATUS.DRAFT:
          return stats.DRAFT
        case CONTRACT_STATUS.PENDING_SIGNATURE:
          return stats.PENDING_SIGNATURE
        case CONTRACT_STATUS.ACTIVE:
          return stats.ACTIVE
        case CONTRACT_STATUS.EXPIRED:
          return stats.EXPIRED
        case CONTRACT_STATUS.TERMINATED:
          return stats.TERMINATED
        case CONTRACT_STATUS.RENEWED:
          return stats.RENEWED
        default:
          return 0
      }
    },
    [contractsResponse?.stats],
  )

  return {
    contracts: pagedContracts,
    rawContracts: contracts,
    isLoading,
    isFetching,
    totalItems: filteredContracts.length,
    totalPages,
    currentPage: page,
    pageSize: limit,
    activeTab,
    searchTerm,
    modalMode,
    selectedContract,
    handleEdit,
    handleRenew,
    handleTerminate,
    handleCloseModal,
    getTabCount,
    handleTabChange,
    handleSearch,
    handlePageChange,
    handleLimitChange,
    handleSignContract,
  }
}

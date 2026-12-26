import { DataTablePage, useConfirm } from "@/components/common"
import { ContractModal } from "@/components/features/employee-contract/ContractModal"
import { useContractsColumns } from "@/components/features/employee-contract/use-contracts-columns"
import { getContractStatusLabel } from "@/config/entities/employee-contract.config"
import { ROUTES } from "@/config/routes.config"
import {
  CONTRACT_STATUS_TABS,
  useContractsManagement,
} from "@/hooks/employee-contract/use-contracts-management"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import type { IContract } from "@/types/employee-contract.types"

import { useMemo } from "react"

import { Plus } from "lucide-react"

/**
 * Standardized Employee Contracts management page.
 * Thin declarative composition shell powered by DataTablePage, useContractsManagement, and useContractsColumns.
 */
export default function ContractsPage() {
  const { t } = useLocale()
  const confirm = useConfirm()
  const {
    contracts,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    currentPage,
    pageSize,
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
    handleTabHover,
    handleSearch,
    handlePageChange,
    handleLimitChange,
    handleSignContract,
  } = useContractsManagement()

  const columns = useContractsColumns({
    confirm,
    onEdit: handleEdit,
    onRenew: handleRenew,
    onTerminate: handleTerminate,
    onSignContract: handleSignContract,
  })

  const tabsConfig = useMemo(
    () => ({
      items: CONTRACT_STATUS_TABS.map((tab) => ({
        id: tab.id,
        label:
          tab.id === "all"
            ? t("employees:contractsInsurance.tabs.all")
            : getContractStatusLabel(tab.id),
        count: getTabCount(tab.id),
      })),
      activeTab,
      onTabChange: handleTabChange,
      onTabHover: handleTabHover,
    }),
    [activeTab, getTabCount, handleTabChange, handleTabHover, t],
  )

  return (
    <>
      <DataTablePage<IContract>
        title={t("employees:contractsInsurance.contractsPage.title")}
        description={t("employees:contractsInsurance.contractsPage.description")}
        density="compact"
        primaryAction={{
          label: t("employees:contractsInsurance.contractsPage.addContract"),
          icon: Plus,
          onClick: () => {
            routerNavigate(ROUTES.HRM.CREATE_CONTRACT)
          },
        }}
        tabs={tabsConfig}
        search={{
          placeholder: t("employees:contractsInsurance.contractsPage.searchPlaceholder"),
          value: searchTerm,
          onSearch: handleSearch,
        }}
        columns={columns}
        data={contracts}
        keyExtractor={(contract) => contract.id}
        onRowClick={handleEdit}
        activeRowKey={modalMode ? (selectedContract?.id ?? null) : null}
        isLoading={isLoading}
        isFetching={isFetching}
        emptyState={{
          title: t("employees:contractsInsurance.contractsPage.emptyTitle"),
          description: t("employees:contractsInsurance.contractsPage.emptyDescription"),
        }}
        pagination={{
          currentPage,
          totalPages,
          totalItems,
          itemsPerPage: pageSize,
          onPageChange: handlePageChange,
          onItemsPerPageChange: handleLimitChange,
        }}
      />

      {modalMode && selectedContract && (
        <ContractModal
          isOpen={Boolean(modalMode)}
          onClose={handleCloseModal}
          employeeId={selectedContract.employeeId}
          mode={modalMode}
          contract={selectedContract}
        />
      )}
    </>
  )
}

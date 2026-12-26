import { DataTablePage } from "@/components/common"
import { UsersManagementStatusLegend } from "@/components/features/security/UsersManagementStatusLegend"
import {
  type IUserListItem,
  useUsersManagementColumns,
} from "@/components/features/security/use-users-management-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useUsersManagementMaster } from "@/hooks/security/use-users-management-master"
import { useLocale } from "@/hooks/use-locale"

import { useMemo } from "react"

import { Lock, Users as UsersIcon } from "lucide-react"

/**
 * UsersManagement page component.
 * Pure orchestrator managing user accounts, lockout monitoring, and credential unlock flows.
 */
export default function UsersManagement() {
  const { t } = useLocale()
  const {
    setQuery,
    currentPage,
    pageSize,
    activeTab,
    handleTabChange,
    search,
    handleSearch,
    displayData,
    allUsers,
    lockedUsers,
    isLoading,
    isFetching,
    handleUnlock,
    unlockMutation,
    total,
    totalPages,
  } = useUsersManagementMaster()

  const rows = (displayData ?? []) as IUserListItem[]

  const columns = useUsersManagementColumns({
    activeTab,
    lockedUsers,
    handleUnlock,
    isUnlockPending: unlockMutation.isPending,
  })

  const tabsConfig = useMemo(
    () => ({
      items: [
        {
          id: "all",
          label: t("security:accessLogs.usersManagement.tabs.all"),
          count: allUsers?.meta.total || SYSTEM_CONFIG.PAGINATION.EMPTY_COUNT,
          icon: UsersIcon,
        },
        {
          id: "locked",
          label: t("security:accessLogs.usersManagement.tabs.locked"),
          count: lockedUsers?.length || SYSTEM_CONFIG.PAGINATION.EMPTY_COUNT,
          icon: Lock,
        },
      ],
      activeTab,
      onTabChange: (id: string) => {
        handleTabChange(id as "all" | "locked")
      },
    }),
    [activeTab, allUsers?.meta.total, lockedUsers?.length, handleTabChange, t],
  )

  return (
    <DataTablePage<IUserListItem>
      title={t("security:accessLogs.usersManagement.title")}
      description={t("security:accessLogs.usersManagement.description")}
      variant="viewport"
      data={rows}
      columns={columns}
      isLoading={isLoading}
      isFetching={isFetching}
      tabs={tabsConfig}
      keyExtractor={(user) => user.id || user.employeeId || ""}
      search={{
        value: search,
        onSearch: (val: string) => {
          handleSearch(val)
        },
        placeholder: t("security:accessLogs.usersManagement.searchPlaceholder"),
      }}
      toolbarActions={<UsersManagementStatusLegend />}
      emptyState={{
        icon: UsersIcon,
        title: t("security:accessLogs.usersManagement.empty.title"),
        description: t("security:accessLogs.usersManagement.empty.description"),
      }}
      pagination={
        total > 0
          ? {
              currentPage,
              totalPages,
              totalItems: total,
              itemsPerPage: pageSize,
              onPageChange: (p) => {
                setQuery((prev) => ({ ...prev, page: p }))
              },
              onItemsPerPageChange: (limit) => {
                setQuery((prev) => ({
                  ...prev,
                  limit,
                  page: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
                }))
              },
              pageSizeOptions: SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS as unknown as number[],
            }
          : undefined
      }
    />
  )
}

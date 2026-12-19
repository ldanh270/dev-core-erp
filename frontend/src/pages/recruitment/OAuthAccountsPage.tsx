import { DataTablePage } from "@/components/common"
import { ConnectOAuthModal } from "@/components/features/recruitment/ConnectOAuthModal"
import { OAuthAccountsChannelFilter } from "@/components/features/recruitment/OAuthAccountsChannelFilter"
import { getOAuthAccountsColumns } from "@/components/features/recruitment/oauth-accounts-columns"
import { useOAuthAccountsManagement } from "@/hooks/recruitment/use-oauth-accounts-management"
import { useLocale } from "@/hooks/use-locale"
import type { IOAuthAccount } from "@/lib/api/recruitment.api"

import { useMemo } from "react"

import { Plus } from "lucide-react"

/**
 * Tier 2 Page Orchestrator for linked OAuth channels.
 * Encapsulates channel filtering, connect modals, and credential management.
 */
export default function OAuthAccountsPage() {
  const { t, locale } = useLocale()
  const {
    accounts,
    totalAccounts,
    isLoading,
    keyword,
    channelFilter,
    page,
    setPage,
    pageSize,
    handlePageSizeChange,
    handleSearch,
    handleChannelFilterChange,
    handleResetFilters,
    hasActiveFilters,
    tabsConfig,
    isConnectModalOpen,
    setIsConnectModalOpen,
    selectedChannel,
    setSelectedChannel,
    accountName,
    setAccountName,
    isConnecting,
    handleOpenConnect,
    handleStartOAuth,
    handleDelete,
  } = useOAuthAccountsManagement()

  const columns = useMemo(
    () =>
      getOAuthAccountsColumns({
        onOpenConnect: handleOpenConnect,
        onDelete: handleDelete,
        locale,
      }),
    [handleOpenConnect, handleDelete, locale],
  )

  return (
    <>
      <DataTablePage<IOAuthAccount>
        title={t("recruitment:postingsIntake.oauthAccounts.page.title")}
        description={t("recruitment:postingsIntake.oauthAccounts.page.description")}
        variant="viewport"
        data={accounts}
        columns={columns}
        isLoading={isLoading}
        tabs={tabsConfig}
        keyExtractor={(acc) => acc.id}
        search={{
          value: keyword,
          onSearch: handleSearch,
          placeholder: t("recruitment:postingsIntake.oauthAccounts.page.searchPlaceholder"),
        }}
        primaryAction={{
          label: t("recruitment:postingsIntake.oauthAccounts.page.connectButton"),
          icon: Plus,
          onClick: () => handleOpenConnect(),
        }}
        filters={
          <OAuthAccountsChannelFilter
            channelFilter={channelFilter}
            hasActiveFilters={hasActiveFilters}
            onChannelFilterChange={handleChannelFilterChange}
            onResetFilters={handleResetFilters}
          />
        }
        emptyState={{
          title: hasActiveFilters
            ? t("recruitment:postingsIntake.oauthAccounts.page.emptyFilteredTitle")
            : t("recruitment:postingsIntake.oauthAccounts.page.emptyTitle"),
          description: hasActiveFilters
            ? t("recruitment:postingsIntake.oauthAccounts.page.emptyFilteredDescription")
            : t("recruitment:postingsIntake.oauthAccounts.page.emptyDescription"),
        }}
        pagination={{
          currentPage: page,
          totalPages: Math.max(1, Math.ceil(totalAccounts / pageSize)),
          totalItems: totalAccounts,
          itemsPerPage: pageSize,
          onPageChange: setPage,
          onItemsPerPageChange: handlePageSizeChange,
        }}
      />

      <ConnectOAuthModal
        open={isConnectModalOpen}
        onOpenChange={setIsConnectModalOpen}
        selectedChannel={selectedChannel}
        onChannelChange={setSelectedChannel}
        accountName={accountName}
        onAccountNameChange={setAccountName}
        isConnecting={isConnecting}
        onStartOAuth={handleStartOAuth}
      />
    </>
  )
}

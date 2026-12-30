import { useConfirm } from "@/components/common"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { getPostingChannelLabel } from "@/hooks/recruitment/use-job-postings-management"
import {
  useDeleteOAuthAccount,
  useOAuthAccounts,
} from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import apiClient from "@/lib/api-client"
import type { IOAuthAccount } from "@/lib/api/recruitment.api"
import { toast } from "@/lib/toast"

import { useCallback, useEffect, useMemo, useState } from "react"

const CHANNEL_QUERY_PARAM = "channel"

type OAuthTabId = "all" | "google_form" | "linkedin" | "facebook" | "other"

/**
 * Handles third-party OAuth provider connection lifecycles, account synchronization,
 * search/filter states, and mutation workflows.
 */
export function useOAuthAccountsManagement() {
  const { t, locale } = useLocale()
  const {
    page,
    setPage,
    pageSize,
    setPageSize: handlePageSizeChange,
    search: keyword,
    setSearch: handleSearch,
    activeTab,
    setActiveTab,
    getParam,
    setParam,
    resetParams,
    searchParams,
    setSearchParams,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
  })
  const channelFilter = getParam(CHANNEL_QUERY_PARAM, "all")
  const { data: accounts = [], isLoading } = useOAuthAccounts()
  const deleteMutation = useDeleteOAuthAccount()
  const confirm = useConfirm()

  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false)
  const [selectedChannel, setSelectedChannel] = useState<string>("google_form")
  const [accountName, setAccountName] = useState<string>("")
  const [targetAccountId, setTargetAccountId] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)

  useEffect(() => {
    const error = searchParams.get(QUERY_PARAMS.ERROR)
    const success = searchParams.get(QUERY_PARAMS.SUCCESS)
    if (error) {
      toast.error(t("recruitment:postingsIntake.oauthAccounts.toasts.connectFailed", { error }))
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.delete("error")
        return next
      })
    } else if (success === "connected") {
      toast.success(t("recruitment:postingsIntake.oauthAccounts.toasts.googleConnected"))
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.delete("success")
        return next
      })
    }
  }, [searchParams, setSearchParams, t])

  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      const normalizedChannel = acc.channel.toUpperCase()
      if (activeTab === "google_form" && normalizedChannel !== "GOOGLE_FORM") return false
      if (activeTab === "linkedin" && normalizedChannel !== "LINKEDIN") return false
      if (activeTab === "facebook" && normalizedChannel !== "FACEBOOK") return false
      if (
        activeTab === "other" &&
        ["GOOGLE_FORM", "LINKEDIN", "FACEBOOK"].includes(normalizedChannel)
      ) {
        return false
      }

      if (channelFilter !== "all" && normalizedChannel !== channelFilter.toUpperCase()) return false

      const searchStr = keyword.toLowerCase().trim()
      if (!searchStr) return true

      const name = (acc.name || "").toLowerCase()
      const channel = acc.channel.toLowerCase()
      const id = acc.id.toLowerCase()

      return name.includes(searchStr) || channel.includes(searchStr) || id.includes(searchStr)
    })
  }, [accounts, activeTab, channelFilter, keyword])

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: accounts.length,
      google_form: 0,
      linkedin: 0,
      facebook: 0,
      other: 0,
    }

    for (const acc of accounts) {
      const normalizedChannel = acc.channel.toUpperCase()
      if (normalizedChannel === "GOOGLE_FORM") counts.google_form++
      else if (normalizedChannel === "LINKEDIN") counts.linkedin++
      else if (normalizedChannel === "FACEBOOK") counts.facebook++
      else counts.other++
    }

    return counts
  }, [accounts])

  const handleResetFilters = useCallback(() => {
    resetParams([CHANNEL_QUERY_PARAM])
  }, [resetParams])

  const hasActiveFilters = activeTab !== "all" || channelFilter !== "all" || keyword.trim() !== ""

  const handleOpenConnect = useCallback((channel?: string, accountId?: string) => {
    setSelectedChannel(channel || "google_form")
    setTargetAccountId(accountId || null)
    setAccountName("")
    setIsConnectModalOpen(true)
  }, [])

  const handleStartOAuth = useCallback(async () => {
    if (!accountName.trim()) {
      toast.error(t("recruitment:postingsIntake.oauthAccounts.toasts.nameRequired"))
      return
    }

    if (selectedChannel.toUpperCase() === "GOOGLE_FORM") {
      setIsConnecting(true)
      try {
        const queryParams = new URLSearchParams({
          channel: selectedChannel,
          name: accountName.trim(),
          ...(targetAccountId ? { accountId: targetAccountId } : {}),
        })
        const res = await apiClient.get<{ data: { authUrl: string } }>(
          `/recruitment/oauth/google/connect?${queryParams.toString()}`,
        )
        const rawAuthUrl = res.data?.data?.authUrl
        if (rawAuthUrl) {
          const parsed = new URL(rawAuthUrl)
          if (parsed.protocol === "https:" || parsed.protocol === "http:") {
            window.location.assign(parsed.toString())
          } else {
            toast.error(t("recruitment:postingsIntake.oauthAccounts.toasts.invalidAuthUrl"))
            setIsConnecting(false)
          }
        } else {
          toast.error(t("recruitment:postingsIntake.oauthAccounts.toasts.missingAuthUrl"))
          setIsConnecting(false)
        }
      } catch {
        toast.error(t("recruitment:postingsIntake.oauthAccounts.toasts.connectError"))
        setIsConnecting(false)
      }
    } else {
      toast.info(
        t("recruitment:postingsIntake.oauthAccounts.toasts.channelUnsupported", {
          channel: getPostingChannelLabel(selectedChannel, locale),
        }),
      )
      setIsConnectModalOpen(false)
    }
  }, [accountName, locale, selectedChannel, t, targetAccountId])

  const handleDelete = useCallback(
    async (id: string, name?: string) => {
      const isConfirmed = await confirm({
        title: t("recruitment:postingsIntake.oauthAccounts.unlinkConfirm.title"),
        description: t("recruitment:postingsIntake.oauthAccounts.unlinkConfirm.description", {
          name: name || id,
        }),
        confirmText: t("recruitment:postingsIntake.oauthAccounts.unlinkConfirm.confirm"),
        cancelText: t("recruitment:postingsIntake.oauthAccounts.unlinkConfirm.cancel"),
        variant: "destructive",
      })

      if (isConfirmed) {
        deleteMutation.mutate(id)
      }
    },
    [confirm, deleteMutation, t],
  )

  const handleChannelFilterChange = useCallback(
    (val: string) => {
      setParam(CHANNEL_QUERY_PARAM, val, "all")
    },
    [setParam],
  )

  const tabsConfig = useMemo(() => {
    const tabItems: Array<{ id: OAuthTabId; label: string; count: number }> = [
      {
        id: "all",
        label: t("recruitment:postingsIntake.oauthAccounts.tabs.all"),
        count: tabCounts.all,
      },
      {
        id: "google_form",
        label: t("recruitment:postingsIntake.oauthAccounts.tabs.googleForm"),
        count: tabCounts.google_form,
      },
      {
        id: "linkedin",
        label: t("recruitment:postingsIntake.oauthAccounts.tabs.linkedin"),
        count: tabCounts.linkedin,
      },
      {
        id: "facebook",
        label: t("recruitment:postingsIntake.oauthAccounts.tabs.facebook"),
        count: tabCounts.facebook,
      },
      {
        id: "other",
        label: t("recruitment:postingsIntake.oauthAccounts.tabs.other"),
        count: tabCounts.other,
      },
    ]
    return {
      items: tabItems,
      activeTab,
      onTabChange: setActiveTab,
    }
  }, [activeTab, setActiveTab, t, tabCounts])

  const totalPages = Math.max(1, Math.ceil(filteredAccounts.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), totalPages)

  const paginatedAccounts: IOAuthAccount[] = useMemo(() => {
    return filteredAccounts.slice((safePage - 1) * pageSize, safePage * pageSize)
  }, [filteredAccounts, safePage, pageSize])

  return {
    accounts: paginatedAccounts,
    totalAccounts: filteredAccounts.length,
    isLoading,
    activeTab,
    keyword,
    channelFilter,
    page: safePage,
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
  }
}

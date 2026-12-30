import {
  getRequisitionStatusLabel,
  getRequisitionStatusVariant,
} from "@/config/entities/recruitment.config"
import { RECRUITMENT_MESSAGES } from "@/config/messages/recruitment.message"
import { QUERY_PARAMS } from "@/config/system.config"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { i18n } from "@/i18n"
import { jobPostingApi, requisitionApi } from "@/lib/api/recruitment.api"
import { toast } from "@/lib/toast"
import type { IJobPosting } from "@/types/recruitment.types"
import { extractErrorMessage } from "@/utils/error-helper"

import { useCallback, useEffect, useMemo, useState } from "react"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"

export const REQUISITION_DETAIL_TABS = [
  {
    id: "overview",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.requisitionDetail.tabs.overview")
    },
  },
  {
    id: "postings",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.requisitionDetail.tabs.postings")
    },
  },
  {
    id: "candidate",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.requisitionDetail.tabs.candidate")
    },
  },
  {
    id: "kanban",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.requisitionDetail.tabs.kanban")
    },
  },
  {
    id: "interviews",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.requisitionDetail.tabs.interviews")
    },
  },
  {
    id: "offers",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.requisitionDetail.tabs.offers")
    },
  },
  {
    id: "background-checks",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.requisitionDetail.tabs.backgroundChecks")
    },
  },
  {
    id: "activity",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.requisitionDetail.tabs.activity")
    },
  },
] as const

export type RequisitionDetailTabId = (typeof REQUISITION_DETAIL_TABS)[number]["id"]

/**
 * Manages detailed state, deep link tab routing, workflow actions (close/reopen/delete),
 * and posting modal visibility for a single job requisition.
 */
export function useRequisitionDetail() {
  const { id = "", tab } = useParams<{ id: string; tab?: string }>()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { hasPermission } = usePermission()
  const { t } = useLocale()
  const queryClient = useQueryClient()

  const [search, setSearch] = useState("")
  const [isPostingOpen, setIsPostingOpen] = useState(
    searchParams.get(QUERY_PARAMS.CREATE_POSTING) === "1",
  )
  const [selectedPosting, setSelectedPosting] = useState<IJobPosting | null>(null)
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null)

  const activeTab: RequisitionDetailTabId = REQUISITION_DETAIL_TABS.some((item) => item.id === tab)
    ? (tab as RequisitionDetailTabId)
    : "overview"

  useEffect(() => {
    if (id && tab !== activeTab) {
      navigate(`/recruitment/requisitions/${id}/${activeTab}`, { replace: true })
    }
  }, [activeTab, id, navigate, tab])

  const {
    data: workspace,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["recruitment", "requisition-workspace", id],
    queryFn: () => requisitionApi.workspace(id),
    enabled: Boolean(id),
  })

  const { data: activities = [] } = useQuery({
    queryKey: ["recruitment", "requisition-activities", id],
    queryFn: () => requisitionApi.activities(id),
    enabled: Boolean(id),
  })

  const postings = workspace?.requisition.postings ?? []
  const applications = useMemo(
    () => workspace?.applications.data ?? [],
    [workspace?.applications.data],
  )
  const stages = useMemo(() => workspace?.stages ?? [], [workspace?.stages])

  const publishMutation = useMutation({
    mutationFn: (postingId: string) => jobPostingApi.publish({ id: postingId, mode: "connector" }),
    onSuccess: () => {
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.GOOGLE_FORM_PUBLISHED)
      void queryClient.invalidateQueries({
        queryKey: ["recruitment", "requisition-workspace", id],
      })
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  })

  const syncMutation = useMutation({
    mutationFn: (postingId: string) => jobPostingApi.sync(postingId),
    onSuccess: (result) => {
      toast.success(
        RECRUITMENT_MESSAGES.SUCCESS.SYNC_APPLICATIONS_SUCCESS(result.applicationsCreated),
      )
      void queryClient.invalidateQueries({
        queryKey: ["recruitment", "requisition-workspace", id],
      })
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  })

  const filteredCandidates = useMemo(
    () =>
      applications.filter((application) =>
        `${application.candidate.fullName} ${application.candidate.email} ${application.pipelineStage?.name ?? ""} ${application.postingId}`
          .toLocaleLowerCase()
          .includes(search.trim().toLocaleLowerCase()),
      ),
    [applications, search],
  )

  const stageCounts = useMemo(
    () =>
      stages.map((stage) => ({
        ...stage,
        count: applications.filter((application) => application.pipelineStage?.id === stage.id)
          .length,
      })),
    [applications, stages],
  )

  const handleTabChange = useCallback(
    (newTab: string) => {
      navigate(`/recruitment/requisitions/${id}/${newTab}`)
    },
    [id, navigate],
  )

  const handlePostingOpenChange = useCallback(
    (open: boolean) => {
      setIsPostingOpen(open)
      if (!open) {
        setSearchParams({}, { replace: true })
        void queryClient.invalidateQueries({
          queryKey: ["recruitment", "requisition-workspace", id],
        })
      }
    },
    [id, queryClient, setSearchParams],
  )

  const canManagePosting = hasPermission("recruitment.posting.manage")
  const canManageIntake = hasPermission("recruitment.intake.manage")
  const canCreate = hasPermission("recruitment.create")

  const invalidateWorkspace = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: ["recruitment", "requisition-workspace", id],
    })
  }, [id, queryClient])

  const requisition = workspace?.requisition
  const requisitionStatusLabel = requisition ? getRequisitionStatusLabel(requisition.status) : ""
  const requisitionStatusVariant = requisition
    ? getRequisitionStatusVariant(requisition.status)
    : "neutral"
  const requisitionSubtitle = requisition
    ? `${requisition.code} · ${requisition.department || t("recruitment:coreDashboard.requisitions.noDepartment")} · ${requisition.position?.name ?? requisition.positionLevel}`
    : ""

  return {
    id,
    activeTab,
    workspace,
    requisition,
    requisitionStatusLabel,
    requisitionStatusVariant,
    requisitionSubtitle,
    postings,
    applications,
    stages,
    activities,
    filteredCandidates,
    stageCounts,
    search,
    setSearch,
    isPostingOpen,
    setIsPostingOpen,
    handlePostingOpenChange,
    selectedPosting,
    setSelectedPosting,
    selectedAppId,
    setSelectedAppId,
    isLoading,
    error,
    handleTabChange,
    publishMutation,
    syncMutation,
    canManagePosting,
    canManageIntake,
    canCreate,
    invalidateWorkspace,
  }
}

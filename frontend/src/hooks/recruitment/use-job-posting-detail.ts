import { useConfirm } from "@/components/common"
import { POSTING_CHANNEL, POSTING_STATUS } from "@/config/entities/recruitment.config"
import { QUERY_PARAMS } from "@/config/system.config"
import {
  useArchiveJobPosting,
  useJobPosting,
  useSyncJobPosting,
} from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { useQueryParamState } from "@/hooks/use-query-param-state"
import { applicationApi, jobPostingApi } from "@/lib/api/recruitment.api"

import { useCallback, useEffect, useMemo, useState } from "react"

import { useQuery } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router-dom"

/** Navigation tab keys supported by `JobPostingDetailPage`. */
export const JOB_POSTING_DETAIL_TAB_IDS = ["overview", "applicants", "kanban", "activity"] as const

const JOB_POSTING_DETAIL_QUERY_KEYS = {
  OVERVIEW: (id: string) => ["recruitment", "job-posting-overview", id] as const,
  STAGES: (id: string) => ["recruitment", "posting-stages", id] as const,
  APPLICATIONS: (id: string) => ["recruitment", "applications", "posting", id] as const,
  ACTIVITIES: (id: string) => ["recruitment", "job-postings", id, "activities"] as const,
  RESPONSES: (id: string) => ["recruitment", "job-postings", id, "responses"] as const,
} as const

/**
 * Coordinates data fetching, route tab normalization, URL-synced candidate search,
 * sync/archive mutations, and dialog state for `JobPostingDetailPage`.
 *
 * @returns Reactive workspace data, loading/error flags, and memoized user action handlers.
 */
export function useJobPostingDetail() {
  const { t } = useLocale()
  const { id = "", tab } = useParams<{ id: string; tab?: string }>()
  const navigate = useNavigate()
  const confirm = useConfirm()

  const activeTab =
    tab && (JOB_POSTING_DETAIL_TAB_IDS as readonly string[]).includes(tab) ? tab : "overview"

  const tabs = useMemo(
    () =>
      [
        ["overview", t("recruitment:postingsIntake.postingDetail.tabs.overview")],
        ["applicants", t("recruitment:postingsIntake.postingDetail.tabs.applicants")],
        ["kanban", t("recruitment:postingsIntake.postingDetail.tabs.kanban")],
        ["activity", t("recruitment:postingsIntake.postingDetail.tabs.activity")],
      ] as const,
    [t],
  )

  const [query, setQuery] = useQueryParamState<string>(QUERY_PARAMS.SEARCH, {
    defaultValue: "",
    replace: true,
  })
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const { data: posting, isLoading, isError } = useJobPosting(id)

  const { data: overview } = useQuery({
    queryKey: JOB_POSTING_DETAIL_QUERY_KEYS.OVERVIEW(id),
    queryFn: () => jobPostingApi.overview(id),
    enabled: Boolean(id),
  })

  const { data: stages = [] } = useQuery({
    queryKey: JOB_POSTING_DETAIL_QUERY_KEYS.STAGES(id),
    queryFn: () => jobPostingApi.stages(id),
    enabled: Boolean(id),
  })

  const { data: applications } = useQuery({
    queryKey: JOB_POSTING_DETAIL_QUERY_KEYS.APPLICATIONS(id),
    queryFn: () => applicationApi.list({ postingId: id, pageSize: 100 }),
    enabled: Boolean(id),
  })

  const { data: activities = [] } = useQuery({
    queryKey: JOB_POSTING_DETAIL_QUERY_KEYS.ACTIVITIES(id),
    queryFn: () => jobPostingApi.activities(id),
    enabled: Boolean(id),
  })

  const { data: responses = [] } = useQuery({
    queryKey: JOB_POSTING_DETAIL_QUERY_KEYS.RESPONSES(id),
    queryFn: () => jobPostingApi.responses(id),
    enabled: Boolean(id),
  })

  const sync = useSyncJobPosting()
  const archive = useArchiveJobPosting()

  useEffect(() => {
    if (id && tab !== activeTab) {
      navigate(`/recruitment/job-postings/${id}/${activeTab}`, { replace: true })
    }
  }, [activeTab, id, navigate, tab])

  useEffect(() => {
    if (posting?.requisitionId) {
      navigate(`/recruitment/requisitions/${posting.requisitionId}/postings?postingId=${id}`, {
        replace: true,
      })
    }
  }, [id, navigate, posting?.requisitionId])

  const candidates = useMemo(() => applications?.data ?? [], [applications?.data])

  const canSync =
    posting?.channel === POSTING_CHANNEL.GOOGLE_FORM && posting?.status === POSTING_STATUS.OPEN

  const invalidResponses = useMemo(
    () => responses.filter((response) => !response.applicationId),
    [responses],
  )

  const filteredCandidates = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase()
    if (!normalized) return candidates
    return candidates.filter((application) =>
      `${application.candidate.fullName} ${application.candidate.email} ${application.pipelineStage?.name ?? ""}`
        .toLocaleLowerCase()
        .includes(normalized),
    )
  }, [candidates, query])

  const handleTabChange = useCallback(
    (value: string) => {
      navigate(`/recruitment/job-postings/${id}/${value}`)
    },
    [id, navigate],
  )

  const handleSync = useCallback(() => {
    sync.mutate(id)
  }, [id, sync])

  const handleArchive = useCallback(async () => {
    const confirmed = await confirm({
      title: t("recruitment:postingsIntake.postingDetail.archiveConfirm.title"),
      description: t("recruitment:postingsIntake.postingDetail.archiveConfirm.description"),
      variant: "destructive",
    })
    if (confirmed) {
      archive.mutate(id)
    }
  }, [archive, confirm, id, t])

  return {
    id,
    activeTab,
    tabs,
    posting,
    isLoading,
    isError,
    overview,
    stages,
    candidates,
    filteredCandidates,
    activities,
    invalidResponses,
    canSync,
    query,
    setQuery,
    isCreateOpen,
    setIsCreateOpen,
    isSyncPending: sync.isPending,
    isArchivePending: archive.isPending,
    handleTabChange,
    handleSync,
    handleArchive,
  }
}

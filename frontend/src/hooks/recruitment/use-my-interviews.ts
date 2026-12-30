import { INTERVIEW_ROUND_STATUS } from "@/config/entities/recruitment.config"
import { useUpcomingInterviews } from "@/hooks/recruitment/use-recruitment-queries"
import type { IInterviewRound } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

import { addDays, eachDayOfInterval, endOfWeek, isSameDay, startOfWeek, subDays } from "date-fns"

/**
 * Manages calendar intervals, upcoming rounds, search filters,
 * and view mode toggling for interviewer personal scheduling.
 */
export function useMyInterviews() {
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar")
  const [activeTab, setActiveTab] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedInterview, setSelectedInterview] = useState<IInterviewRound | null>(null)
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  )

  const { data: interviews = [], isLoading } = useUpcomingInterviews(7)

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentWeekStart, { weekStartsOn: 1 })
    const end = endOfWeek(currentWeekStart, { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [currentWeekStart])

  const filteredInterviews = useMemo(() => {
    return interviews.filter((interview) => {
      const candidateName = interview.application?.candidate?.fullName || ""
      const title = interview.title || ""
      const matchesSearch =
        candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        title.toLowerCase().includes(searchQuery.toLowerCase())

      if (!matchesSearch) return false

      if (activeTab === "upcoming") return interview.status === INTERVIEW_ROUND_STATUS.SCHEDULED
      if (activeTab.toUpperCase() === INTERVIEW_ROUND_STATUS.COMPLETED)
        return interview.status === INTERVIEW_ROUND_STATUS.COMPLETED
      return true
    })
  }, [interviews, searchQuery, activeTab])

  const todayCount = useMemo(() => {
    const today = new Date()
    return interviews.filter((i) => i.scheduledAt && isSameDay(new Date(i.scheduledAt), today))
      .length
  }, [interviews])

  const pendingCount = useMemo(
    () => interviews.filter((i) => i.status === INTERVIEW_ROUND_STATUS.SCHEDULED).length,
    [interviews],
  )

  const completedCount = useMemo(
    () => interviews.filter((i) => i.status === INTERVIEW_ROUND_STATUS.COMPLETED).length,
    [interviews],
  )

  const handlePrevWeek = useCallback(() => {
    setCurrentWeekStart((prev) => subDays(prev, 7))
  }, [])

  const handleNextWeek = useCallback(() => {
    setCurrentWeekStart((prev) => addDays(prev, 7))
  }, [])

  const handleCurrentWeek = useCallback(() => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))
  }, [])

  const handleSelectInterview = useCallback((interview: IInterviewRound | null) => {
    setSelectedInterview(interview)
  }, [])

  return {
    viewMode,
    setViewMode,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedInterview,
    handleSelectInterview,
    weekDays,
    filteredInterviews,
    interviewsCount: interviews.length,
    todayCount,
    pendingCount,
    completedCount,
    isLoading,
    handlePrevWeek,
    handleNextWeek,
    handleCurrentWeek,
  }
}

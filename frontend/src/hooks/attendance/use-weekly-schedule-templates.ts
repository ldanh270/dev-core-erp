import { weeklyScheduleTemplatesApi } from "@/lib/api/attendance.api"
import type {
  IApplyWeeklyScheduleTemplatePayload,
  ICreateWeeklyScheduleTemplatePayload,
  IUpdateWeeklyScheduleTemplatePayload,
} from "@/types/attendance.types"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

/** TanStack Query cache key root for weekly schedule template queries. */
export const WEEKLY_SCHEDULE_TEMPLATES_KEY = ["weekly-schedule-templates"] as const

/** TanStack Query hook fetching and caching weekly schedule templates data from the ERP API. */
export function useWeeklyScheduleTemplates(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: WEEKLY_SCHEDULE_TEMPLATES_KEY,
    queryFn: weeklyScheduleTemplatesApi.getAll,
    ...options,
  })
}

/** TanStack Query hook fetching and caching weekly schedule template data from the ERP API. */
export function useWeeklyScheduleTemplate(id: string | null) {
  return useQuery({
    queryKey: [...WEEKLY_SCHEDULE_TEMPLATES_KEY, id],
    queryFn: () => {
      if (!id) {
        throw new Error("Template id is required")
      }
      return weeklyScheduleTemplatesApi.getById(id)
    },
    enabled: Boolean(id),
  })
}

/** TanStack Query mutation hook to create weekly schedule template and invalidate dependent cached queries. */
export function useCreateWeeklyScheduleTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ICreateWeeklyScheduleTemplatePayload) =>
      weeklyScheduleTemplatesApi.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: WEEKLY_SCHEDULE_TEMPLATES_KEY })
    },
  })
}

/** TanStack Query mutation hook to update weekly schedule template and invalidate dependent cached queries. */
export function useUpdateWeeklyScheduleTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }: IUpdateWeeklyScheduleTemplatePayload & { id: string }) =>
      weeklyScheduleTemplatesApi.update(id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: WEEKLY_SCHEDULE_TEMPLATES_KEY })
    },
  })
}

/** TanStack Query mutation hook to delete weekly schedule template and invalidate dependent cached queries. */
export function useDeleteWeeklyScheduleTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => weeklyScheduleTemplatesApi.delete(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: WEEKLY_SCHEDULE_TEMPLATES_KEY })
    },
  })
}

/** TanStack Query mutation hook to apply weekly schedule template and invalidate dependent cached queries. */
export function useApplyWeeklyScheduleTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      templateId,
      ...data
    }: IApplyWeeklyScheduleTemplatePayload & { templateId: string }) =>
      weeklyScheduleTemplatesApi.apply(templateId, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: WEEKLY_SCHEDULE_TEMPLATES_KEY })
      void qc.invalidateQueries({ queryKey: ["employee-schedule"] })
      void qc.invalidateQueries({ queryKey: ["my-schedule"] })
    },
  })
}

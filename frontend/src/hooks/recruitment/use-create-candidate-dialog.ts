import { useLocale } from "@/hooks/use-locale"
import { jobPostingApi } from "@/lib/api/recruitment.api"
import { toast } from "@/lib/toast"
import { extractErrorMessage } from "@/utils/error-helper"

import { useCallback, useState } from "react"

import { useMutation, useQueryClient } from "@tanstack/react-query"

/** Options passed to `useCreateCandidateDialog`. */
export interface IUseCreateCandidateDialogOptions {
  postingId: string
  onOpenChange: (open: boolean) => void
}

const RECRUITMENT_INVALIDATION_KEYS = {
  APPLICATIONS: ["recruitment", "applications"] as const,
  POSTING_KANBAN: (postingId: string) => ["recruitment", "posting-kanban", postingId] as const,
  POSTING_OVERVIEW: (postingId: string) =>
    ["recruitment", "job-posting-overview", postingId] as const,
} as const

/**
 * Encapsulates form state and creation mutation for manually adding a candidate
 * under a specific job posting.
 *
 * @param options - Target posting identifier and dialog visibility callback.
 * @returns Field values, setters, pending flag, and form submit handler.
 */
export function useCreateCandidateDialog({
  postingId,
  onOpenChange,
}: IUseCreateCandidateDialogOptions) {
  const { t } = useLocale()
  const queryClient = useQueryClient()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [cvUrl, setCvUrl] = useState("")
  const [notes, setNotes] = useState("")

  const resetForm = useCallback(() => {
    setFullName("")
    setEmail("")
    setPhone("")
    setCvUrl("")
    setNotes("")
  }, [])

  const createMutation = useMutation({
    mutationFn: () =>
      jobPostingApi.createCandidate(postingId, {
        fullName,
        email,
        phone: phone || undefined,
        cvUrl: cvUrl || undefined,
        notes: notes || undefined,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RECRUITMENT_INVALIDATION_KEYS.APPLICATIONS })
      void queryClient.invalidateQueries({
        queryKey: RECRUITMENT_INVALIDATION_KEYS.POSTING_KANBAN(postingId),
      })
      void queryClient.invalidateQueries({
        queryKey: RECRUITMENT_INVALIDATION_KEYS.POSTING_OVERVIEW(postingId),
      })
      toast.success(t("recruitment:postingsIntake.createCandidateDialog.toasts.created"))
      onOpenChange(false)
      resetForm()
    },
    onError: (error: unknown) => toast.error(extractErrorMessage(error)),
  })

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault()
      createMutation.mutate()
    },
    [createMutation],
  )

  return {
    fullName,
    setFullName,
    email,
    setEmail,
    phone,
    setPhone,
    cvUrl,
    setCvUrl,
    notes,
    setNotes,
    isPending: createMutation.isPending,
    handleSubmit,
  }
}

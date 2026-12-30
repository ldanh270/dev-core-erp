import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import { toast } from "@/lib/toast"
import type { IJobPosting, IRecruitmentFormField } from "@/types/recruitment.types"

import { useMemo, useState } from "react"

/**
 * Resolves fallback intake schema fields, date locale formatting, and clipboard
 * copy feedback states for `ViewJobPostingDialog`.
 *
 * @param posting - Selected job posting entity to inspect, or `null` when closed.
 * @returns Translation helper, resolved field schema, formatted locale, and clipboard copy handlers.
 */
export function useViewJobPostingDialog(posting: IJobPosting | null) {
  const { t, locale } = useLocale()
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  const defaultPostingFields = useMemo<IRecruitmentFormField[]>(
    () => [
      {
        key: "full_name",
        label: t("recruitment:postingsIntake.defaultFields.fullName"),
        type: "SHORT_TEXT",
        required: true,
      },
      {
        key: "email",
        label: t("recruitment:postingsIntake.defaultFields.email"),
        type: "SHORT_TEXT",
        required: true,
      },
      {
        key: "phone",
        label: t("recruitment:postingsIntake.defaultFields.phone"),
        type: "SHORT_TEXT",
        required: false,
      },
      {
        key: "cv_url",
        label: t("recruitment:postingsIntake.defaultFields.cvUrl"),
        type: "SHORT_TEXT",
        required: false,
      },
    ],
    [t],
  )

  const fields = posting?.fields ?? defaultPostingFields

  const handleCopyLink = () => {
    if (!posting?.postingUrl) return
    void navigator.clipboard.writeText(posting.postingUrl)
    setCopiedLink(true)
    toast.success(t("recruitment:postingsIntake.viewPostingDialog.copiedLinkToast"))
    setTimeout(() => {
      setCopiedLink(false)
    }, 2000)
  }

  const handleCopyCode = () => {
    if (!posting?.sourceCode) return
    void navigator.clipboard.writeText(posting.sourceCode)
    setCopiedCode(true)
    toast.success(t("recruitment:postingsIntake.viewPostingDialog.copiedCodeToast"))
    setTimeout(() => {
      setCopiedCode(false)
    }, 2000)
  }

  return {
    t,
    locale,
    dateLocale,
    fields,
    copiedLink,
    copiedCode,
    handleCopyLink,
    handleCopyCode,
  }
}

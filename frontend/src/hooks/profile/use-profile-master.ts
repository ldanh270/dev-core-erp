import { useLocale } from "@/hooks/use-locale"
import {
  useChangePassword,
  useProfile,
  useUpdateProfile,
  useUploadAvatar,
} from "@/hooks/use-profile"
import { i18n } from "@/i18n"
import type { SupportedLocale } from "@/i18n/i18n.constants"
import { toast } from "@/lib/toast"
import { extractErrorMessage } from "@/utils/error-helper"

import { type ChangeEvent, useMemo, useRef, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

/** URL-synced tab keys for the personal profile page. */
export const PROFILE_TAB = {
  PROFILE: "profile",
  PASSWORD: "password",
} as const

export type ProfileTab = (typeof PROFILE_TAB)[keyof typeof PROFILE_TAB]

function createProfileFormSchema(lng?: SupportedLocale) {
  const options = lng ? { lng } : {}
  return z.object({
    fullName: z.string().min(2, i18n.t("auth:profile.validation.fullNameMin", options)).max(100),
    phone: z
      .string()
      .regex(/^[0-9+\-\s()]{7,20}$/, i18n.t("auth:profile.validation.phoneInvalid", options))
      .optional()
      .or(z.literal("")),
    dateOfBirth: z.string().optional().or(z.literal("")),
    nationalId: z
      .string()
      .min(9, i18n.t("auth:profile.validation.nationalIdMin", options))
      .max(20)
      .optional()
      .or(z.literal("")),
    address: z.string().max(500).optional().or(z.literal("")),
  })
}

export const profileFormSchema = createProfileFormSchema()

export type ProfileFormValues = z.infer<typeof profileFormSchema>

function createPasswordFormSchema(lng?: SupportedLocale) {
  const options = lng ? { lng } : {}
  return z
    .object({
      oldPassword: z
        .string()
        .min(1, i18n.t("auth:profile.validation.oldPasswordRequired", options)),
      newPassword: z
        .string()
        .min(8, i18n.t("auth:profile.validation.newPasswordMin", options))
        .regex(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
          i18n.t("auth:profile.validation.newPasswordComplexity", options),
        ),
      confirmPassword: z
        .string()
        .min(1, i18n.t("auth:profile.validation.confirmPasswordRequired", options)),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: i18n.t("auth:profile.validation.confirmPasswordMismatch", options),
      path: ["confirmPassword"],
    })
}

export const passwordFormSchema = createPasswordFormSchema()

export type PasswordFormValues = z.infer<typeof passwordFormSchema>

/**
 * Orchestrates user profile viewing, editing, avatar upload, password change, and personal employee linking.
 *
 * @returns Profile query state, form instances, tab controls, and mutation handlers.
 */
export const useProfileMaster = () => {
  const { t, locale } = useLocale()
  const { data: profile, isLoading, isError, error, refetch } = useProfile()
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const changePasswordMut = useChangePassword()

  const [activeTab, setActiveTab] = useState<ProfileTab>(PROFILE_TAB.PROFILE)
  const [isEditing, setIsEditing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const activeProfileSchema = useMemo(() => createProfileFormSchema(locale), [locale])
  const activePasswordSchema = useMemo(() => createPasswordFormSchema(locale), [locale])

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(activeProfileSchema),
  })

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(activePasswordSchema),
  })

  const handleEditClick = () => {
    if (profile) {
      profileForm.reset({
        fullName: profile.fullName || "",
        phone: profile.phone || "",
        dateOfBirth: profile.dateOfBirth || "",
        nationalId: profile.nationalId || "",
        address: profile.address || "",
      })
    }
    setIsEditing(true)
  }

  const handleCancelClick = () => {
    setIsEditing(false)
    profileForm.reset()
  }

  const onProfileSubmit = (data: ProfileFormValues) => {
    updateProfile.mutate(
      {
        fullName: data.fullName,
        phone: data.phone || undefined,
        dateOfBirth: data.dateOfBirth || undefined,
        nationalId: data.nationalId || undefined,
        address: data.address || undefined,
      },
      {
        onSuccess: () => {
          setIsEditing(false)
          toast.success(t("auth:profile.toasts.profileUpdateSuccess"))
        },
        onError: (err) => {
          toast.error(extractErrorMessage(err) || t("auth:profile.toasts.profileUpdateFailed"))
        },
      },
    )
  }

  const onPasswordSubmit = (data: PasswordFormValues) => {
    changePasswordMut.mutate(
      {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      },
      {
        onSuccess: () => {
          toast.success(t("auth:profile.toasts.passwordChangeSuccess"))
          passwordForm.reset()
        },
        onError: (err) => {
          toast.error(extractErrorMessage(err) || t("auth:profile.toasts.passwordChangeFailed"))
        },
      },
    )
  }

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    uploadAvatar.mutate(file, {
      onSuccess: () => {
        if (fileInputRef.current) fileInputRef.current.value = ""
        toast.success(t("auth:profile.toasts.avatarUploadSuccess"))
      },
      onError: (err) => {
        if (fileInputRef.current) fileInputRef.current.value = ""
        toast.error(extractErrorMessage(err) || t("auth:profile.toasts.avatarUploadFailed"))
      },
    })
  }

  const handleTabChange = (nextTab: string) => {
    setActiveTab(nextTab === PROFILE_TAB.PASSWORD ? PROFILE_TAB.PASSWORD : PROFILE_TAB.PROFILE)
    setIsEditing(false)
  }

  return {
    profile,
    isLoading,
    isError,
    error,
    refetch,
    activeTab,
    isEditing,
    fileInputRef,
    profileForm,
    passwordForm,
    handleEditClick,
    handleCancelClick,
    onProfileSubmit,
    onPasswordSubmit,
    handleAvatarChange,
    handleTabChange,
    updateProfile,
    uploadAvatar,
    changePasswordMut,
  }
}

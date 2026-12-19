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

import { useMemo, useRef, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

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

export const useProfileMaster = () => {
  const { t, locale } = useLocale()
  const { data: profile, isLoading, isError } = useProfile()
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const changePasswordMut = useChangePassword()

  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile")
  const [isEditing, setIsEditing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState<string | null>(null)
  const [passwordErrorMsg, setPasswordErrorMsg] = useState<string | null>(null)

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
    const updateData = {
      fullName: data.fullName,
      phone: data.phone || undefined,
      dateOfBirth: data.dateOfBirth || undefined,
      nationalId: data.nationalId || undefined,
      address: data.address || undefined,
    }

    updateProfile.mutate(updateData, {
      onSuccess: () => {
        setIsEditing(false)
        toast.success(t("auth:profile.toasts.profileUpdateSuccess"))
      },
      onError: (err) => {
        const errorObj = err as { response?: { data?: { message?: string } } }
        const errorMsg =
          errorObj.response?.data?.message || t("auth:profile.toasts.profileUpdateFailed")
        toast.error(errorMsg)
      },
    })
  }

  const onPasswordSubmit = (data: PasswordFormValues) => {
    setPasswordSuccessMsg(null)
    setPasswordErrorMsg(null)
    changePasswordMut.mutate(
      {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      },
      {
        onSuccess: () => {
          const successText = t("auth:profile.toasts.passwordChangeSuccess")
          setPasswordSuccessMsg(successText)
          toast.success(successText)
          passwordForm.reset()
        },
        onError: (err) => {
          const errorObj = err as { response?: { data?: { message?: string } } }
          const errorMsg =
            errorObj.response?.data?.message || t("auth:profile.toasts.passwordChangeFailed")
          setPasswordErrorMsg(errorMsg)
          toast.error(errorMsg)
        },
      },
    )
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    uploadAvatar.mutate(file, {
      onSuccess: () => {
        if (fileInputRef.current) fileInputRef.current.value = ""
        toast.success(t("auth:profile.toasts.avatarUploadSuccess"))
      },
      onError: (err) => {
        const errorObj = err as { response?: { data?: { message?: string } } }
        const errorMsg =
          errorObj.response?.data?.message || t("auth:profile.toasts.avatarUploadFailed")
        toast.error(errorMsg)
      },
    })
  }

  const handleTabChange = (v: string) => {
    setActiveTab(v as "profile" | "password")
    setIsEditing(false)
    if (v === "password") {
      setPasswordSuccessMsg(null)
      setPasswordErrorMsg(null)
    }
  }

  return {
    profile,
    isLoading,
    isError,
    activeTab,
    isEditing,
    fileInputRef,
    passwordSuccessMsg,
    passwordErrorMsg,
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

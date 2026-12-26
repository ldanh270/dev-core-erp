import { PageCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { PasswordFormValues } from "@/hooks/profile/use-profile-master"
import { useLocale } from "@/hooks/use-locale"

import { useState } from "react"

import { Eye, EyeOff } from "lucide-react"
import type { FieldErrors, UseFormRegister, UseFormRegisterReturn } from "react-hook-form"

export interface IProfilePasswordSectionProps {
  register: UseFormRegister<PasswordFormValues>
  errors: FieldErrors<PasswordFormValues>
  onSubmit: (e: React.FormEvent) => void
  onReset: () => void
  isPending: boolean
}

interface IProfilePasswordFieldProps {
  id: string
  label: string
  autoComplete: string
  registration: UseFormRegisterReturn
  errorMessage?: string
  helperText?: string
}

function ProfilePasswordField({
  id,
  label,
  autoComplete,
  registration,
  errorMessage,
  helperText,
}: IProfilePasswordFieldProps) {
  const { t } = useLocale()
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label} <span className="text-destructive">*</span>
      </Label>
      <div className="relative flex items-center">
        <Input
          id={id}
          type={isVisible ? "text" : "password"}
          autoComplete={autoComplete}
          {...registration}
          className={errorMessage ? "border-destructive pr-11 rounded-full" : "pr-11 rounded-full"}
        />
        <button
          type="button"
          onClick={() => {
            setIsVisible((prev) => !prev)
          }}
          aria-label={isVisible ? t("auth:login.hidePassword") : t("auth:login.showPassword")}
          className="absolute right-3.5 text-muted-foreground hover:text-foreground focus:outline-none cursor-pointer"
          tabIndex={-1}
        >
          {isVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {errorMessage ? (
        <p className="text-xs text-destructive">{errorMessage}</p>
      ) : helperText ? (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      ) : null}
    </div>
  )
}

/**
 * Presentational form section for user credential and password modification.
 */
export function ProfilePasswordSection({
  register,
  errors,
  onSubmit,
  onReset,
  isPending,
}: IProfilePasswordSectionProps) {
  const { t } = useLocale()

  return (
    <div className="mx-auto max-w-lg">
      <PageCard
        title={t("auth:profile.password.title")}
        description={t("auth:profile.password.description")}
      >
        <form onSubmit={onSubmit} className="space-y-5">
          <ProfilePasswordField
            id="oldPassword"
            label={t("auth:profile.password.oldPasswordLabel")}
            autoComplete="current-password"
            registration={register("oldPassword")}
            errorMessage={errors.oldPassword?.message}
          />

          <ProfilePasswordField
            id="newPassword"
            label={t("auth:profile.password.newPasswordLabel")}
            autoComplete="new-password"
            registration={register("newPassword")}
            errorMessage={errors.newPassword?.message}
            helperText={t("auth:profile.validation.newPasswordComplexity")}
          />

          <ProfilePasswordField
            id="confirmPassword"
            label={t("auth:profile.password.confirmPasswordLabel")}
            autoComplete="new-password"
            registration={register("confirmPassword")}
            errorMessage={errors.confirmPassword?.message}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onReset}
              disabled={isPending}
              className="rounded-full cursor-pointer"
            >
              {t("auth:profile.password.clearInputs")}
            </Button>
            <Button type="submit" disabled={isPending} className="rounded-full cursor-pointer">
              {isPending ? t("common:actions.processing") : t("auth:profile.password.submit")}
            </Button>
          </div>
        </form>
      </PageCard>
    </div>
  )
}

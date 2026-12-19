import { PageCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { PasswordFormValues } from "@/hooks/profile/use-profile-master"
import { useLocale } from "@/hooks/use-locale"

import type { FieldErrors, UseFormRegister } from "react-hook-form"

export interface IProfilePasswordSectionProps {
  register: UseFormRegister<PasswordFormValues>
  errors: FieldErrors<PasswordFormValues>
  onSubmit: (e: React.FormEvent) => void
  onReset: () => void
  isPending: boolean
  successMsg?: string | null
  errorMsg?: string | null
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
  successMsg,
  errorMsg,
}: IProfilePasswordSectionProps) {
  const { t } = useLocale()

  return (
    <div className="max-w-xl mx-auto">
      <PageCard>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="border-b border-border/40 pb-3 mb-1">
            <h3 className="text-sm font-bold text-foreground">
              {t("auth:profile.password.title")}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("auth:profile.password.description")}
            </p>
          </div>

          {successMsg && (
            <div className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 p-3 rounded-lg text-xs font-semibold">
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="bg-rose-500/10 text-rose-700 dark:text-rose-400 p-3 rounded-lg text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="oldPassword">
              {t("auth:profile.password.oldPasswordLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              id="oldPassword"
              type="password"
              autoComplete="current-password"
              {...register("oldPassword")}
              className={errors.oldPassword ? "border-destructive rounded-full" : "rounded-full"}
            />
            {errors.oldPassword && (
              <p className="text-xs text-destructive mt-1">{errors.oldPassword.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="newPassword">
              {t("auth:profile.password.newPasswordLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              {...register("newPassword")}
              className={errors.newPassword ? "border-destructive rounded-full" : "rounded-full"}
            />
            {errors.newPassword && (
              <p className="text-xs text-destructive mt-1">{errors.newPassword.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">
              {t("auth:profile.password.confirmPasswordLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              {...register("confirmPassword")}
              className={
                errors.confirmPassword ? "border-destructive rounded-full" : "rounded-full"
              }
            />
            {errors.confirmPassword && (
              <p className="text-xs text-destructive mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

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

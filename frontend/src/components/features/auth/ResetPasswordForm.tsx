import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLocale } from "@/hooks/use-locale"
import type { ResetPasswordSchemaType } from "@/schemas/auth.schema"

import { Eye, EyeOff, Loader2 } from "lucide-react"
import type { FieldErrors, UseFormRegister } from "react-hook-form"

/**
 * Props for ResetPasswordForm component.
 */
export interface IResetPasswordFormProps {
  register: UseFormRegister<ResetPasswordSchemaType>
  errors: FieldErrors<ResetPasswordSchemaType>
  showPassword: boolean
  onTogglePassword: () => void
  isResettingPassword: boolean
  onSubmit: (e: React.FormEvent) => void
  onBackToLogin: () => void
}

/**
 * Presenter component rendering the new password form inputs, validation, and action buttons.
 */
export function ResetPasswordForm({
  register,
  errors,
  showPassword,
  onTogglePassword,
  isResettingPassword,
  onSubmit,
  onBackToLogin,
}: IResetPasswordFormProps) {
  const { t } = useLocale()
  const newPasswordLabel = t("auth:resetPassword.newPasswordLabel")

  return (
    <>
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground">
          {t("auth:resetPassword.formTitle")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("auth:resetPassword.formDescription")}</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <input type="hidden" {...register("token")} />

        <div className="space-y-2">
          <Label htmlFor="newPassword" title={newPasswordLabel}>
            {newPasswordLabel}
          </Label>
          <div className="relative flex items-center">
            <Input
              id="newPassword"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              {...register("newPassword")}
              className={
                errors.newPassword ? "border-destructive pr-12 rounded-full" : "pr-12 rounded-full"
              }
            />
            <button
              type="button"
              onClick={onTogglePassword}
              aria-label={
                showPassword ? t("auth:login.hidePassword") : t("auth:login.showPassword")
              }
              className="absolute right-4 text-muted-foreground hover:text-foreground focus:outline-none cursor-pointer"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.newPassword && (
            <p className="text-xs font-medium text-destructive ml-4">
              {errors.newPassword.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full text-sm font-semibold rounded-full"
          disabled={isResettingPassword}
        >
          {isResettingPassword ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("common:actions.processing")}
            </>
          ) : (
            t("auth:resetPassword.submit")
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          onClick={onBackToLogin}
          className="w-full text-sm font-semibold flex items-center justify-center gap-2 rounded-full"
        >
          {t("auth:resetPassword.backToLogin")}
        </Button>
      </form>
    </>
  )
}

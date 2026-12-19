import { AuthSplitLayout } from "@/components/features/auth/AuthSplitLayout"
import { InvalidTokenCard } from "@/components/features/auth/InvalidTokenCard"
import { ResetPasswordForm } from "@/components/features/auth/ResetPasswordForm"
import { ValidatingTokenLoader } from "@/components/features/auth/ValidatingTokenLoader"
import { useResetPassword } from "@/hooks/auth/use-reset-password"
import { useLocale } from "@/hooks/use-locale"

/**
 * ResetPassword page component
 * Pure declarative orchestrator coordinating token verification state and forms.
 */
export default function ResetPassword() {
  const { t } = useLocale()
  const {
    isValidating,
    tokenValid,
    showPassword,
    setShowPassword,
    form: {
      register,
      formState: { errors },
    },
    isResettingPassword,
    onSubmit,
    backToLogin,
  } = useResetPassword()

  return isValidating ? (
    <ValidatingTokenLoader />
  ) : !tokenValid ? (
    <InvalidTokenCard onBackToLogin={backToLogin} />
  ) : (
    <AuthSplitLayout
      title={t("auth:resetPassword.pageTitle")}
      description={t("auth:resetPassword.pageDescription")}
    >
      <ResetPasswordForm
        register={register}
        errors={errors}
        showPassword={showPassword}
        onTogglePassword={() => {
          setShowPassword((prev) => !prev)
        }}
        isResettingPassword={isResettingPassword}
        onSubmit={onSubmit}
        onBackToLogin={backToLogin}
      />
    </AuthSplitLayout>
  )
}

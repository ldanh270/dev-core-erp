import { AuthSplitLayout } from "@/components/features/auth/AuthSplitLayout"
import { ForgotPasswordDialog } from "@/components/features/auth/ForgotPasswordDialog"
import { LoginForm } from "@/components/features/auth/LoginForm"
import MockSpreadsheetCard from "@/components/features/auth/MockSpreadsheetCard"
import { useLogin } from "@/hooks/auth/use-login"
import { useLocale } from "@/hooks/use-locale"

/**
 * Login page component
 * Pure declarative orchestrator coordinating authentication state and presenters.
 */
export default function Login() {
  const { t } = useLocale()
  const {
    loginForm: {
      register,
      formState: { errors },
    },
    showPassword,
    setShowPassword,
    showForgotModal,
    setShowForgotModal,
    forgotEmail,
    setForgotEmail,
    isLoggingIn,
    isSendingForgotPassword,
    onSubmit,
    handleForgotPassword,
  } = useLogin()

  return (
    <AuthSplitLayout
      title={t("auth:login.heroTitle")}
      description={t("auth:login.heroDescription")}
      showSliderDots
      bottomSlot={<MockSpreadsheetCard />}
    >
      <LoginForm
        register={register}
        errors={errors}
        showPassword={showPassword}
        onTogglePassword={() => {
          setShowPassword((prev) => !prev)
        }}
        isLoggingIn={isLoggingIn}
        onSubmit={onSubmit}
        onOpenForgotPassword={() => {
          setShowForgotModal(true)
        }}
      />

      <ForgotPasswordDialog
        isOpen={showForgotModal}
        onClose={() => {
          setShowForgotModal(false)
          setForgotEmail("")
        }}
        email={forgotEmail}
        onEmailChange={setForgotEmail}
        onSubmit={handleForgotPassword}
        isSubmitting={isSendingForgotPassword}
      />
    </AuthSplitLayout>
  )
}

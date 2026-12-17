import { TimePicker } from "@/components/common"
import { ApplicationFileUploader } from "@/components/features/application/ApplicationFileUploader"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { useLocale } from "@/hooks/use-locale"

/** Props accepted by `ForgotCardApplicationFields`. */
export interface IForgotCardApplicationFieldsProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
}

/** Check-in/check-out time pickers and evidence uploader for forgot-card applications. */
export function ForgotCardApplicationFields({
  type,
  form,
  set,
}: IForgotCardApplicationFieldsProps) {
  const { t } = useLocale()

  return type !== APPLICATION_TYPES.FORGOT_CARD.LABEL ? null : (
    <>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.forgotCardFields.checkInLabel")}
        </label>
        <TimePicker
          value={form.checkInAt}
          onChange={(val) => {
            set("checkInAt", val)
          }}
          placeholder={t("application:createPage.timeSection.forgotCardFields.checkInPlaceholder")}
          size="sm"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.forgotCardFields.checkOutLabel")}
        </label>
        <TimePicker
          value={form.checkOutAt}
          onChange={(val) => {
            set("checkOutAt", val)
          }}
          placeholder={t("application:createPage.timeSection.forgotCardFields.checkOutPlaceholder")}
          size="sm"
        />
      </div>
      <div className="col-span-2 space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.forgotCardFields.evidenceLabel")}
        </label>
        <ApplicationFileUploader
          onUploadSuccess={(url) => {
            set("documentUrl", url)
          }}
        />
        {form.documentUrl && (
          <div className="mt-1 text-xs font-medium text-primary">
            {t("application:createPage.timeSection.forgotCardFields.uploadedPrefix")}{" "}
            <a href={form.documentUrl} target="_blank" rel="noreferrer" className="underline">
              {t("application:createPage.timeSection.forgotCardFields.viewDocument")}
            </a>
          </div>
        )}
      </div>
    </>
  )
}

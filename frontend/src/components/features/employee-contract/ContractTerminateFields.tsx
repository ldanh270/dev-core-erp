import { DatePicker } from "@/components/common"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useLocale } from "@/hooks/use-locale"

/** Props contract for `ContractTerminateFields`. */
export interface IContractTerminateFieldsProps {
  terminationDate: string
  setTerminationDate: (val: string) => void
  terminationReason: string
  setTerminationReason: (val: string) => void
}

/**
 * Renders the termination date and reason form fields shown when `ContractModal` runs in `terminate` mode.
 *
 * @param props - Controlled termination date and reason bindings (`IContractTerminateFieldsProps`).
 */
export function ContractTerminateFields({
  terminationDate,
  setTerminationDate,
  terminationReason,
  setTerminationReason,
}: IContractTerminateFieldsProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="terminationDate" className="text-xs font-medium">
          {t("employees:contractsInsurance.modal.terminateFields.dateLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <DatePicker
          id="terminationDate"
          value={terminationDate || null}
          onChange={(val) => setTerminationDate(val || "")}
          placeholder={t("employees:contractsInsurance.modal.terminateFields.datePlaceholder")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="terminationReason" className="text-xs font-medium">
          {t("employees:contractsInsurance.modal.terminateFields.reasonLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="terminationReason"
          placeholder={t("employees:contractsInsurance.modal.terminateFields.reasonPlaceholder")}
          value={terminationReason}
          onChange={(e) => setTerminationReason(e.target.value)}
          className="rounded-xl border-border resize-none"
          rows={3}
          required
        />
      </div>
    </div>
  )
}

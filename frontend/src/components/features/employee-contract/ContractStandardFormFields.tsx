import { DatePicker } from "@/components/common"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  CONTRACT_TYPES,
  type ContractType,
  getContractTypeLabel,
} from "@/config/entities/employee-contract.config"
import { useLocale } from "@/hooks/use-locale"

interface IContractStandardFormFieldsProps {
  contractType: ContractType
  setContractType: (val: ContractType) => void
  contractNumber: string
  setContractNumber: (val: string) => void
  title: string
  setTitle: (val: string) => void
  startDate: string
  setStartDate: (val: string) => void
  endDate: string
  setEndDate: (val: string) => void
  trialEndDate: string
  setTrialEndDate: (val: string) => void
  salary: string
  setSalary: (val: string) => void
  probationSalary: string
  setProbationSalary: (val: string) => void
  note: string
  setNote: (val: string) => void
}

/**
 * Reusable labor contract input fields covering type, duration, compensation, and terms.
 * Used across modal and full-page contract creation workflows.
 */
export function ContractStandardFormFields({
  contractType,
  setContractType,
  contractNumber,
  setContractNumber,
  title,
  setTitle,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  trialEndDate,
  setTrialEndDate,
  salary,
  setSalary,
  probationSalary,
  setProbationSalary,
  note,
  setNote,
}: IContractStandardFormFieldsProps) {
  const { t } = useLocale()

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2 sm:col-span-1 space-y-2">
        <Label htmlFor="contractType" className="text-xs font-medium">
          {t("employees:contractsInsurance.standardFields.contractTypeLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <Select
          value={contractType}
          onValueChange={(val) => {
            setContractType(val as ContractType)
          }}
        >
          <SelectTrigger className="rounded-full">
            <SelectValue
              placeholder={t("employees:contractsInsurance.standardFields.contractTypePlaceholder")}
            />
          </SelectTrigger>
          <SelectContent>
            {CONTRACT_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {getContractTypeLabel(type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="col-span-2 sm:col-span-1 space-y-2">
        <Label htmlFor="contractNumber" className="text-xs font-medium">
          {t("employees:contractsInsurance.standardFields.contractNumberLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <Input
          id="contractNumber"
          value={contractNumber}
          onChange={(e) => {
            setContractNumber(e.target.value)
          }}
          placeholder="HD-XXXX"
          className="rounded-full"
          required
        />
      </div>

      <div className="col-span-2 space-y-2">
        <Label htmlFor="title" className="text-xs font-medium">
          {t("employees:contractsInsurance.standardFields.titleLabel")}
        </Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
          }}
          placeholder={t("employees:contractsInsurance.standardFields.titlePlaceholder")}
          className="rounded-full"
        />
      </div>

      <div className="col-span-2 sm:col-span-1 space-y-2">
        <Label htmlFor="startDate" className="text-xs font-medium">
          {t("employees:contractsInsurance.standardFields.startDateLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <DatePicker
          id="startDate"
          value={startDate || null}
          onChange={(val) => {
            setStartDate(val || "")
          }}
          placeholder={t("employees:contractsInsurance.standardFields.startDatePlaceholder")}
        />
      </div>

      <div className="col-span-2 sm:col-span-1 space-y-2">
        <Label htmlFor="endDate" className="text-xs font-medium">
          {t("employees:contractsInsurance.standardFields.endDateLabel")}{" "}
          {contractType === "INDEFINITE"
            ? ""
            : t("employees:contractsInsurance.standardFields.endDateIndefiniteHint")}
        </Label>
        <DatePicker
          id="endDate"
          value={endDate || null}
          minDate={startDate}
          onChange={(val) => {
            setEndDate(val || "")
          }}
          placeholder={t("employees:contractsInsurance.standardFields.endDatePlaceholder")}
        />
      </div>

      {contractType === "TRIAL" && (
        <div className="col-span-2 sm:col-span-1 space-y-2">
          <Label htmlFor="trialEndDate" className="text-xs font-medium">
            {t("employees:contractsInsurance.standardFields.trialEndDateLabel")}
          </Label>
          <DatePicker
            id="trialEndDate"
            value={trialEndDate || null}
            onChange={(val) => {
              setTrialEndDate(val || "")
            }}
            placeholder={t("employees:contractsInsurance.standardFields.trialEndDatePlaceholder")}
          />
        </div>
      )}

      <div className="col-span-2 sm:col-span-1 space-y-2">
        <Label htmlFor="salary" className="text-xs font-medium">
          {t("employees:contractsInsurance.standardFields.salaryLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <Input
          id="salary"
          type="number"
          value={salary}
          onChange={(e) => {
            setSalary(e.target.value)
          }}
          placeholder="0"
          className="rounded-full"
          required
        />
      </div>

      {contractType === "TRIAL" && (
        <div className="col-span-2 sm:col-span-1 space-y-2">
          <Label htmlFor="probationSalary" className="text-xs font-medium">
            {t("employees:contractsInsurance.standardFields.probationSalaryLabel")}
          </Label>
          <Input
            id="probationSalary"
            type="number"
            value={probationSalary}
            onChange={(e) => {
              setProbationSalary(e.target.value)
            }}
            placeholder="0"
            className="rounded-full"
          />
        </div>
      )}

      <div className="col-span-2 space-y-2">
        <Label htmlFor="note" className="text-xs font-medium">
          {t("employees:contractsInsurance.standardFields.noteLabel")}
        </Label>
        <Textarea
          id="note"
          placeholder={t("employees:contractsInsurance.standardFields.notePlaceholder")}
          value={note}
          onChange={(e) => {
            setNote(e.target.value)
          }}
          className="rounded-xl border-border resize-none"
          rows={2}
        />
      </div>
    </div>
  )
}

import { ContractStandardFormFields } from "@/components/features/employee-contract/ContractStandardFormFields"
import { ContractTerminateFields } from "@/components/features/employee-contract/ContractTerminateFields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  type ContractModalMode,
  useContractModal,
} from "@/hooks/employee-contract/use-contract-modal"
import { useLocale } from "@/hooks/use-locale"
import type { IContract } from "@/types/employee-contract.types"

export type { ContractModalMode }

/** Props contract for `ContractModal`. */
export interface IContractModalProps {
  isOpen: boolean
  onClose: () => void
  employeeId: string
  mode: ContractModalMode
  contract?: IContract | null
}

/**
 * Renders the modal dialog for creating, editing, renewing, or terminating an employee labor contract.
 * UI only; form seeding, state management, and mutations live in `useContractModal`.
 *
 * @param props - Visibility controls, target employee/contract, and active mode (`IContractModalProps`).
 */
export function ContractModal({
  isOpen,
  onClose,
  employeeId,
  mode,
  contract,
}: IContractModalProps) {
  const { t } = useLocale()
  const {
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
    terminationReason,
    setTerminationReason,
    terminationDate,
    setTerminationDate,
    isPending,
    titleText,
    descriptionText,
    submitLabel,
    handleOpenChange,
    handleSubmit,
  } = useContractModal({ isOpen, onClose, employeeId, mode, contract })

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-135 rounded-xl bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-foreground">{titleText}</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {descriptionText}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            void handleSubmit(event)
          }}
          className="space-y-4 py-2"
        >
          {mode === "terminate" ? (
            <ContractTerminateFields
              terminationDate={terminationDate}
              setTerminationDate={setTerminationDate}
              terminationReason={terminationReason}
              setTerminationReason={setTerminationReason}
            />
          ) : (
            <ContractStandardFormFields
              contractType={contractType}
              setContractType={setContractType}
              contractNumber={contractNumber}
              setContractNumber={setContractNumber}
              title={title}
              setTitle={setTitle}
              startDate={startDate}
              setStartDate={setStartDate}
              endDate={endDate}
              setEndDate={setEndDate}
              trialEndDate={trialEndDate}
              setTrialEndDate={setTrialEndDate}
              salary={salary}
              setSalary={setSalary}
              probationSalary={probationSalary}
              setProbationSalary={setProbationSalary}
              note={note}
              setNote={setNote}
            />
          )}

          <DialogFooter className="pt-4 border-t border-border/40">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
              className="rounded-full"
            >
              {t("employees:contractsInsurance.modal.actions.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className={`rounded-full ${
                mode === "terminate"
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  : ""
              }`}
            >
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

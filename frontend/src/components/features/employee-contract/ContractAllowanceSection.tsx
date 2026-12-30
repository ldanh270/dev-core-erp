import { AllowanceTableRow } from "@/components/features/employee-contract/AllowanceTableRow"
import { CustomAllowanceModal } from "@/components/features/employee-contract/CustomAllowanceModal"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  type IAllowanceRow,
  useContractAllowanceSection,
} from "@/hooks/employee-contract/use-contract-allowance-section"
import { useLocale } from "@/hooks/use-locale"

import { ChevronDown, ChevronUp, PlusCircle } from "lucide-react"

export type { IAllowanceRow }

/** Props contract for `ContractAllowanceSection`. */
export interface IContractAllowanceSectionProps {
  allowanceRows: IAllowanceRow[]
  onAddRow: () => void
  onUpdateRow: (id: string, field: "type" | "value", val: string | number) => void
  onRemoveRow: (id: string) => void
}

/**
 * Renders the collapsible contract allowances table with custom allowance option creation.
 * UI only; accordion state and option management live in `useContractAllowanceSection`.
 *
 * @param props - Allowance rows and CRUD callbacks from the parent contract form (`IContractAllowanceSectionProps`).
 */
export function ContractAllowanceSection({
  allowanceRows,
  onAddRow,
  onUpdateRow,
  onRemoveRow,
}: IContractAllowanceSectionProps) {
  const { t } = useLocale()
  const {
    isOpen,
    toggleOpen,
    isCustomModalOpen,
    setIsCustomModalOpen,
    openCustomModal,
    allowanceOptions,
    handleAddAllowanceOption,
  } = useContractAllowanceSection()

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 flex items-center justify-between bg-muted/50 border-b border-border">
        <button
          type="button"
          onClick={toggleOpen}
          className="flex items-center gap-2 font-semibold text-sm text-foreground cursor-pointer"
        >
          <span className="text-muted-foreground">
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="font-semibold text-foreground">
            {t("employees:contractsInsurance.allowanceSection.title")}
          </h2>
        </button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onAddRow}
          className="text-primary hover:text-primary/90 text-xs font-semibold gap-1 rounded-full"
        >
          <PlusCircle size={15} /> {t("employees:contractsInsurance.allowanceSection.addRow")}
        </Button>
      </div>

      {isOpen && (
        <div className="p-6">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-12 text-center text-xs font-medium">
                  {t("employees:contractsInsurance.allowanceSection.columns.index")}
                </TableHead>
                <TableHead className="text-xs font-medium">
                  {t("employees:contractsInsurance.allowanceSection.columns.type")}
                </TableHead>
                <TableHead className="w-48 text-xs font-medium">
                  {t("employees:contractsInsurance.allowanceSection.columns.amount")}
                </TableHead>
                <TableHead className="w-16 text-center text-xs font-medium">
                  {t("employees:contractsInsurance.allowanceSection.columns.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allowanceRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-6 text-xs text-muted-foreground">
                    {t("employees:contractsInsurance.allowanceSection.emptyMessage")}
                  </TableCell>
                </TableRow>
              ) : (
                allowanceRows.map((row, idx) => (
                  <AllowanceTableRow
                    key={row.id}
                    row={row}
                    index={idx}
                    allowanceOptions={allowanceOptions}
                    onOpenCustomModal={openCustomModal}
                    onUpdateRow={onUpdateRow}
                    onRemoveRow={onRemoveRow}
                  />
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <CustomAllowanceModal
        open={isCustomModalOpen}
        onOpenChange={setIsCustomModalOpen}
        onAddAllowanceOption={handleAddAllowanceOption}
      />
    </div>
  )
}

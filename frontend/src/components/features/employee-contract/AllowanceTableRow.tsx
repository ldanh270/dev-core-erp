import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TableCell, TableRow } from "@/components/ui/table"
import {
  ADD_NEW_ALLOWANCE_SENTINEL,
  type IAllowanceRow,
} from "@/hooks/employee-contract/use-contract-allowance-section"
import { useLocale } from "@/hooks/use-locale"

import { PlusCircle, Trash2 } from "lucide-react"

/** Props contract for `AllowanceTableRow`. */
export interface IAllowanceTableRowProps {
  row: IAllowanceRow
  index: number
  allowanceOptions: string[]
  onOpenCustomModal: () => void
  onUpdateRow: (id: string, field: "type" | "value", val: string | number) => void
  onRemoveRow: (id: string) => void
}

/**
 * Renders a single editable allowance row with type selector, numeric amount input, and delete action.
 *
 * @param props - Row record, display index, available options, and mutation callbacks (`IAllowanceTableRowProps`).
 */
export function AllowanceTableRow({
  row,
  index,
  allowanceOptions,
  onOpenCustomModal,
  onUpdateRow,
  onRemoveRow,
}: IAllowanceTableRowProps) {
  const { t } = useLocale()
  const rowOptions =
    row.type && !allowanceOptions.includes(row.type)
      ? [row.type, ...allowanceOptions]
      : allowanceOptions

  return (
    <TableRow>
      <TableCell className="text-center text-xs font-mono font-medium text-muted-foreground">
        {index + 1}
      </TableCell>
      <TableCell className="p-2">
        <Select
          value={row.type}
          onValueChange={(val) => {
            if (val === ADD_NEW_ALLOWANCE_SENTINEL) {
              onOpenCustomModal()
            } else {
              onUpdateRow(row.id, "type", val)
            }
          }}
        >
          <SelectTrigger className="rounded-full">
            <SelectValue
              placeholder={t("employees:contractsInsurance.allowanceSection.typePlaceholder")}
            />
          </SelectTrigger>
          <SelectContent className="max-h-60 rounded-xl">
            {rowOptions.map((opt) => (
              <SelectItem key={opt} value={opt}>
                {opt}
              </SelectItem>
            ))}
            <div className="p-1 border-t border-border mt-1">
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  onOpenCustomModal()
                }}
                className="w-full text-left px-2 py-1.5 text-xs text-primary font-medium hover:bg-muted rounded-lg flex items-center gap-1.5"
              >
                <PlusCircle size={13} />{" "}
                {t("employees:contractsInsurance.allowanceSection.addCustomOption")}
              </button>
            </div>
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell className="p-2">
        <Input
          type="number"
          placeholder="0"
          value={row.value || ""}
          onChange={(e) => onUpdateRow(row.id, "value", Number(e.target.value))}
          className="rounded-full text-right font-mono"
        />
      </TableCell>
      <TableCell className="text-center p-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemoveRow(row.id)}
          className="text-destructive hover:bg-destructive/10 size-8 p-0 rounded-full"
        >
          <Trash2 size={15} />
        </Button>
      </TableCell>
    </TableRow>
  )
}

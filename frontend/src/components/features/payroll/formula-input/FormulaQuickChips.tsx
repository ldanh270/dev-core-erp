import type {
  FormulaCatalogComponent,
  ICustomFormulaVariable,
  IGroupedFormulaChips,
} from "@/hooks/payroll/use-excel-formula-input"

/** Props contract for `FormulaQuickChips`. */
export interface IFormulaQuickChipsProps {
  customVariables?: readonly ICustomFormulaVariable[]
  hasCatalog: boolean
  groupedChips: IGroupedFormulaChips
  onAppendChip: (code: string) => void
}

interface IChipGroupSectionProps {
  title: string
  items: FormulaCatalogComponent[]
  chipClassName: string
  showFormulaInTitle?: boolean
  onAppendChip: (code: string) => void
}

function ChipGroupSection({
  title,
  items,
  chipClassName,
  showFormulaInTitle = false,
  onAppendChip,
}: IChipGroupSectionProps) {
  if (items.length === 0) return null

  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
        {title}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((comp) => (
          <button
            key={comp.id}
            type="button"
            onClick={() => onAppendChip(comp.code)}
            title={showFormulaInTitle ? `${comp.name} = ${comp.formula}` : comp.name}
            className={chipClassName}
          >
            {comp.code}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * Renders clickable variable/component chips for one-click formula token insertion,
 * supporting either custom domain variables or categorized payroll salary components.
 *
 * @param props - Variable groups and append callback (`IFormulaQuickChipsProps`).
 */
export function FormulaQuickChips({
  customVariables,
  hasCatalog,
  groupedChips,
  onAppendChip,
}: IFormulaQuickChipsProps) {
  if (customVariables && customVariables.length > 0) {
    return (
      <div className="flex flex-wrap gap-1.5 pt-1">
        {customVariables.map((variable) => (
          <button
            key={variable.code}
            type="button"
            onClick={() => onAppendChip(variable.code)}
            title={variable.description || variable.name}
            className="px-2 py-0.5 rounded-full border border-sky-500/20 bg-sky-500/5 hover:bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[11px] font-mono cursor-pointer transition-colors"
          >
            {variable.code}
          </button>
        ))}
      </div>
    )
  }

  if (customVariables || !hasCatalog) return null

  return (
    <div className="space-y-2.5 pt-1">
      <ChipGroupSection
        title="Thành phần hệ thống (Mặc định)"
        items={groupedChips.system}
        chipClassName="px-2 py-0.5 rounded-full border border-sky-500/20 bg-sky-500/5 hover:bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[11px] font-mono cursor-pointer transition-colors"
        onAppendChip={onAppendChip}
      />
      <ChipGroupSection
        title="Thành phần hằng số"
        items={groupedChips.constant}
        chipClassName="px-2 py-0.5 rounded-full border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-mono cursor-pointer transition-colors"
        showFormulaInTitle
        onAppendChip={onAppendChip}
      />
      <ChipGroupSection
        title="Thành phần công thức khác (Gọi chéo làm biến)"
        items={groupedChips.formula}
        chipClassName="px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-mono cursor-pointer transition-colors"
        showFormulaInTitle
        onAppendChip={onAppendChip}
      />
    </div>
  )
}

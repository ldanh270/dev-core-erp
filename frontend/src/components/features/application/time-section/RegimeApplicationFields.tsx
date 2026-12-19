import { AddRegimeCategoryDialog } from "@/components/features/application/AddRegimeCategoryDialog"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { useRegimeCategories } from "@/hooks/attendance/use-regime-categories"
import { useLocale } from "@/hooks/use-locale"

import { useState } from "react"

const EMPTY_REGIME_CATEGORY_VALUE = "__empty_regime_category__"

/** Props accepted by `RegimeApplicationFields`. */
export interface IRegimeApplicationFieldsProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
}

/** Regime category selector with read-only allowance bounds and inline category creation modal. */
export function RegimeApplicationFields({ type, form, set }: IRegimeApplicationFieldsProps) {
  const { t } = useLocale()
  const [isAddRegimeOpen, setIsAddRegimeOpen] = useState(false)
  const { categories } = useRegimeCategories()

  return type !== APPLICATION_TYPES.REGIME.LABEL ? null : (
    <>
      <div className="col-span-2 space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.regimeFields.categoryLabel")}
        </label>
        <div className="flex gap-2">
          <Select
            value={form.regimeCategoryId || EMPTY_REGIME_CATEGORY_VALUE}
            onValueChange={(value) => {
              const nextValue = value === EMPTY_REGIME_CATEGORY_VALUE ? "" : value
              const cat = categories.find((category) => category.id === nextValue)
              set("regimeCategoryId", nextValue)
              if (cat) {
                set("regimeLateMinutes", cat.maxLateMinutes)
                set("regimeEarlyMinutes", cat.maxEarlyMinutes)
              }
            }}
          >
            <SelectTrigger className="h-9 rounded-full bg-background px-3">
              <SelectValue
                placeholder={t(
                  "application:createPage.timeSection.regimeFields.categoryPlaceholder",
                )}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={EMPTY_REGIME_CATEGORY_VALUE}>
                {t("application:createPage.timeSection.regimeFields.categoryPlaceholder")}
              </SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setIsAddRegimeOpen(true)
            }}
            className="h-9 whitespace-nowrap rounded-md"
          >
            {t("application:createPage.timeSection.regimeFields.addNew")}
          </Button>
        </div>
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">
          {t("application:createPage.timeSection.regimeFields.lateMinutesLabel")}
        </label>
        <input
          type="number"
          disabled
          value={form.regimeLateMinutes}
          className="h-9 w-full cursor-not-allowed rounded-full border border-input bg-muted px-4 text-xs text-muted-foreground"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground">
          {t("application:createPage.timeSection.regimeFields.earlyMinutesLabel")}
        </label>
        <input
          type="number"
          disabled
          value={form.regimeEarlyMinutes}
          className="h-9 w-full cursor-not-allowed rounded-full border border-input bg-muted px-4 text-xs text-muted-foreground"
        />
      </div>
      <AddRegimeCategoryDialog
        open={isAddRegimeOpen}
        onOpenChange={setIsAddRegimeOpen}
        onCreated={(category) => {
          set("regimeCategoryId", category.id)
          set("regimeLateMinutes", category.maxLateMinutes)
          set("regimeEarlyMinutes", category.maxEarlyMinutes)
        }}
      />
    </>
  )
}

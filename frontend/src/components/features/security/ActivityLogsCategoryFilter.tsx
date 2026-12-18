import { TYPOGRAPHY } from "@/components/common"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import { Filter } from "lucide-react"

/** Props for `ActivityLogsCategoryFilter`. */
export interface IActivityLogsCategoryFilterProps {
  category: string
  onCategoryChange: (cat: string) => void
}

/** Filter dropdown for selecting activity log categories (AUTH, HRM, SECURITY, etc.). */
export function ActivityLogsCategoryFilter({
  category,
  onCategoryChange,
}: IActivityLogsCategoryFilterProps) {
  const { t } = useLocale()

  return (
    <div className="flex shrink-0 items-center gap-2">
      <Filter className="size-4 shrink-0 text-muted-foreground" />
      <Select value={category || "ALL"} onValueChange={onCategoryChange}>
        <SelectTrigger
          className={cn("w-[155px] rounded-full bg-background", TYPOGRAPHY.TOOLBAR_CONTROL)}
        >
          <SelectValue
            placeholder={t("security:accessLogs.activityLogs.filters.categoryPlaceholder")}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">{t("security:accessLogs.categories.all")}</SelectItem>
          <SelectItem value="AUTH">{t("security:accessLogs.categories.auth")}</SelectItem>
          <SelectItem value="HRM">{t("security:accessLogs.categories.hrm")}</SelectItem>
          <SelectItem value="SECURITY">{t("security:accessLogs.categories.security")}</SelectItem>
          <SelectItem value="ATTENDANCE">
            {t("security:accessLogs.categories.attendance")}
          </SelectItem>
          <SelectItem value="SYSTEM">{t("security:accessLogs.categories.system")}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

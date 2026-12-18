import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useLocale } from "@/hooks/use-locale"

import { ArrowUpDown, Filter } from "lucide-react"

/**
 * Props for PermissionMatrixToolbarActions component.
 */
export interface IPermissionMatrixToolbarActionsProps {
  sortBy: string
  onSortChange: (sort: string) => void
  methodFilter: string
  onMethodChange: (method: string) => void
}

/**
 * Presenter component for sorting and HTTP method filtering in the Permission Matrix view.
 */
export function PermissionMatrixToolbarActions({
  sortBy,
  onSortChange,
  methodFilter,
  onMethodChange,
}: IPermissionMatrixToolbarActionsProps) {
  const { t } = useLocale()

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <ArrowUpDown size={16} className="text-muted-foreground shrink-0" />
        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger className="w-[190px] bg-background rounded-full text-xs font-semibold cursor-pointer">
            <SelectValue
              placeholder={t("security:accessLogs.permissionMatrix.toolbar.sortPlaceholder")}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="DEFAULT">
              {t("security:accessLogs.permissionMatrix.toolbar.sortPathAsc")}
            </SelectItem>
            <SelectItem value="PATH_DESC">
              {t("security:accessLogs.permissionMatrix.toolbar.sortPathDesc")}
            </SelectItem>
            <SelectItem value="SEC_DESC">
              {t("security:accessLogs.permissionMatrix.toolbar.sortSecDesc")}
            </SelectItem>
            <SelectItem value="SEC_ASC">
              {t("security:accessLogs.permissionMatrix.toolbar.sortSecAsc")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Filter size={16} className="text-muted-foreground shrink-0" />
        <Select value={methodFilter} onValueChange={onMethodChange}>
          <SelectTrigger className="w-[160px] bg-background rounded-full text-xs font-semibold cursor-pointer">
            <SelectValue
              placeholder={t("security:accessLogs.permissionMatrix.toolbar.methodPlaceholder")}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">
              {t("security:accessLogs.permissionMatrix.toolbar.allMethods")}
            </SelectItem>
            <SelectItem value="GET">GET</SelectItem>
            <SelectItem value="POST">POST</SelectItem>
            <SelectItem value="PUT">PUT</SelectItem>
            <SelectItem value="PATCH">PATCH</SelectItem>
            <SelectItem value="DELETE">DELETE</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

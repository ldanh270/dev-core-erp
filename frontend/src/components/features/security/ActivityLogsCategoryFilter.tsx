import { TYPOGRAPHY } from "@/components/common"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Filter className="size-4 shrink-0 text-muted-foreground" />
      <Select value={category || "ALL"} onValueChange={onCategoryChange}>
        <SelectTrigger
          className={cn("w-[155px] rounded-full bg-background", TYPOGRAPHY.TOOLBAR_CONTROL)}
        >
          <SelectValue placeholder="Danh mục" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Tất cả danh mục</SelectItem>
          <SelectItem value="AUTH">Xác thực</SelectItem>
          <SelectItem value="HRM">Nhân sự</SelectItem>
          <SelectItem value="SECURITY">Bảo mật</SelectItem>
          <SelectItem value="ATTENDANCE">Chấm công</SelectItem>
          <SelectItem value="SYSTEM">Hệ thống</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"

import { RotateCcw } from "lucide-react"

/** Props for the application type filter dropdown and reset button. */
export interface IApplicationFilterControlsProps {
  typeFilter: string
  onTypeFilterChange: (value: string) => void
  onReset: () => void
}

/**
 * Presentational filter bar allowing users to filter applications by type or reset active filters.
 *
 * @param props - Current type filter value and change/reset callbacks.
 */
export function ApplicationFilterControls({
  typeFilter,
  onTypeFilterChange,
  onReset,
}: IApplicationFilterControlsProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-[180px]">
        <Select value={typeFilter} onValueChange={onTypeFilterChange}>
          <SelectTrigger
            aria-label="Lọc theo loại đơn"
            className="bg-background border-border shadow-none rounded-full h-10 text-sm font-medium"
          >
            <SelectValue placeholder="Loại đơn" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="all">Tất cả loại đơn</SelectItem>
            {Object.values(APPLICATION_TYPES).map((type) => (
              <SelectItem key={type.LABEL} value={type.LABEL}>
                {type.DESCRIPTION}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onReset}
        className="h-10 gap-1.5 rounded-full text-sm font-medium"
      >
        <RotateCcw className="size-4" />
        Đặt lại
      </Button>
    </div>
  )
}

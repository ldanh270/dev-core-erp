import { DynamicListCard } from "@/components/features/employees/wizard/bio/DynamicListCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { IExperienceItem } from "@/types/employee-wizard.types"

import { Trash2 } from "lucide-react"

/** Props accepted by `BioExperienceSection`. */
export interface IBioExperienceSectionProps {
  experiences: IExperienceItem[]
  addExperience: () => void
  updateExperience: (id: string, field: keyof IExperienceItem, value: string) => void
  removeExperience: (id: string) => void
}

/** Repeatable work experience card list inside the employee creation wizard. */
export function BioExperienceSection({
  experiences,
  addExperience,
  updateExperience,
  removeExperience,
}: IBioExperienceSectionProps) {
  return (
    <DynamicListCard
      title="Kinh nghiệm làm việc"
      actionLabel="Thêm kinh nghiệm"
      onAdd={addExperience}
      isEmpty={experiences.length === 0}
      emptyText="Chưa có thông tin kinh nghiệm làm việc"
    >
      {experiences.map((item, idx) => (
        <div
          key={item.id}
          className="relative space-y-3 rounded-xl border border-border/70 bg-card/40 p-4"
        >
          <div className="flex items-center justify-between border-b border-border/50 pb-2">
            <span className="font-mono text-xs font-semibold text-muted-foreground">
              #{idx + 1}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                removeExperience(item.id)
              }}
              className="h-7 gap-1 rounded-full px-2 text-xs text-destructive hover:bg-destructive/10"
            >
              <Trash2 size={13} /> Xóa
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Từ tháng/năm</Label>
              <Input
                placeholder="Từ mm/yyyy"
                value={item.fromMonthYear}
                onChange={(e) => {
                  updateExperience(item.id, "fromMonthYear", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Đến tháng/năm</Label>
              <Input
                placeholder="Đến mm/yyyy"
                value={item.toMonthYear}
                onChange={(e) => {
                  updateExperience(item.id, "toMonthYear", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                Nơi làm việc / Công ty
              </Label>
              <Input
                placeholder="Nhập tên nơi làm việc"
                value={item.company}
                onChange={(e) => {
                  updateExperience(item.id, "company", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Vị trí đảm nhận</Label>
              <Input
                placeholder="Nhập chức danh / vị trí"
                value={item.position}
                onChange={(e) => {
                  updateExperience(item.id, "position", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground">Mô tả công việc</Label>
              <Input
                placeholder="Mô tả tóm tắt nhiệm vụ chính"
                value={item.description}
                onChange={(e) => {
                  updateExperience(item.id, "description", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
          </div>
        </div>
      ))}
    </DynamicListCard>
  )
}

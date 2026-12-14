import { DynamicListCard } from "@/components/features/employees/wizard/bio/DynamicListCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { IEducationItem } from "@/types/employee-wizard.types"

import { Trash2 } from "lucide-react"

/** Props accepted by `BioEducationSection`. */
export interface IBioEducationSectionProps {
  educations: IEducationItem[]
  addEducation: () => void
  updateEducation: (id: string, field: keyof IEducationItem, value: string) => void
  removeEducation: (id: string) => void
}

/** Repeatable education history card list inside the employee creation wizard. */
export function BioEducationSection({
  educations,
  addEducation,
  updateEducation,
  removeEducation,
}: IBioEducationSectionProps) {
  return (
    <DynamicListCard
      title="Trình độ học vấn"
      actionLabel="Thêm trình độ"
      onAdd={addEducation}
      isEmpty={educations.length === 0}
      emptyText="Chưa có thông tin trình độ học vấn"
    >
      {educations.map((item, idx) => (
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
                removeEducation(item.id)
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
                  updateEducation(item.id, "fromMonthYear", e.target.value)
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
                  updateEducation(item.id, "toMonthYear", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                Bằng cấp / Trình độ
              </Label>
              <Input
                placeholder="Nhập bằng cấp / trình độ"
                value={item.degree}
                onChange={(e) => {
                  updateEducation(item.id, "degree", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Chuyên ngành</Label>
              <Input
                placeholder="Nhập chuyên ngành"
                value={item.major}
                onChange={(e) => {
                  updateEducation(item.id, "major", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Hình thức đào tạo</Label>
              <Input
                placeholder="Chính quy, tại chức..."
                value={item.trainingType}
                onChange={(e) => {
                  updateEducation(item.id, "trainingType", e.target.value)
                }}
                className="rounded-full text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                Nơi đào tạo / Trường
              </Label>
              <Input
                placeholder="Nhập tên trường đào tạo"
                value={item.school}
                onChange={(e) => {
                  updateEducation(item.id, "school", e.target.value)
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

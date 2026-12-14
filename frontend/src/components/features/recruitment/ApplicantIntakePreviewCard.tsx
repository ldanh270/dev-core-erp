import { PageCard, SectionHeader } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { getTableColWidthPx } from "@/config/table-columns.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { cn } from "@/lib/utils"
import type { IApplicantImportRow } from "@/types/recruitment.types"

import { Inbox, Upload } from "lucide-react"

/** Props accepted by `ApplicantIntakePreviewCard`. */
export interface IApplicantIntakePreviewCardProps {
  rawCsv: string
  rows: IApplicantImportRow[]
  validationErrors: Array<{ row: number; message: string }>
  canSubmit: boolean
  isPending: boolean
  onRawCsvChange: (value: string) => void
  onSubmit: () => void
  canManageIntake: boolean
}

/** Pure UI presenter rendering raw CSV preview, parsed applicant table, and submission trigger. */
export function ApplicantIntakePreviewCard({
  rawCsv,
  rows,
  validationErrors,
  canSubmit,
  isPending,
  onRawCsvChange,
  onSubmit,
  canManageIntake,
}: IApplicantIntakePreviewCardProps) {
  return (
    <PageCard padding="sm" className="overflow-hidden p-0">
      <div className="border-b border-border p-4">
        <SectionHeader
          title={`Dữ liệu xem trước (${rows.length} hồ sơ)`}
          description="Có thể dán trực tiếp dữ liệu CSV vào ô bên dưới."
          className="mb-0 border-b-0 pb-0"
        />
      </div>
      <div className="p-4">
        <Textarea
          value={rawCsv}
          onChange={(event) => {
            onRawCsvChange(event.target.value)
          }}
          className="min-h-32 rounded-xl font-mono text-xs"
        />
      </div>
      <div className="max-h-80 overflow-auto border-b border-t border-border">
        <Table>
          <TableHeader className="sticky top-0 bg-muted/40">
            <TableRow>
              <TableHead
                className={cn("h-10 px-4 py-2", TYPOGRAPHY.TABLE_HEADER)}
                style={{ width: getTableColWidthPx("TITLE") }}
              >
                Họ tên
              </TableHead>
              <TableHead
                className={cn("h-10 px-4 py-2", TYPOGRAPHY.TABLE_HEADER)}
                style={{ width: getTableColWidthPx("CONTACT") }}
              >
                Email
              </TableHead>
              <TableHead
                className={cn("h-10 px-4 py-2", TYPOGRAPHY.TABLE_HEADER)}
                style={{ width: getTableColWidthPx("CONTACT") }}
              >
                Điện thoại
              </TableHead>
              <TableHead
                className={cn("h-10 px-4 py-2", TYPOGRAPHY.TABLE_HEADER)}
                style={{ width: getTableColWidthPx("TITLE") }}
              >
                CV URL
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center text-xs text-muted-foreground">
                  <Inbox className="mx-auto mb-2 h-6 w-6 opacity-40" />
                  Chưa có dữ liệu hợp lệ để hiển thị
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, index) => (
                <TableRow
                  key={`${row.email}-${index}`}
                  className="transition-colors duration-100 hover:bg-muted/25"
                >
                  <TableCell className={cn("h-[60px] px-4 py-3", TYPOGRAPHY.CELL_PRIMARY)}>
                    {row.fullName}
                  </TableCell>
                  <TableCell className={cn("h-[60px] px-4 py-3", TYPOGRAPHY.CELL_SECONDARY)}>
                    {row.email}
                  </TableCell>
                  <TableCell className={cn("h-[60px] px-4 py-3", TYPOGRAPHY.CELL_SECONDARY)}>
                    {row.phone || "—"}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "h-[60px] max-w-52 truncate px-4 py-3",
                      TYPOGRAPHY.CELL_SECONDARY,
                    )}
                  >
                    {row.cvUrl || "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {validationErrors.length > 0 && (
        <div className="border-t border-border bg-destructive/5 p-4">
          <p className="text-sm font-medium text-destructive">
            Cần sửa {validationErrors.length} lỗi trước khi import
          </p>
          <ul className="mt-2 max-h-28 overflow-auto text-xs text-destructive">
            {validationErrors.map((error) => (
              <li key={`${error.row}-${error.message}`}>
                Dòng {error.row}: {error.message}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-sm text-muted-foreground">
          Mỗi dòng tạo một Candidate/Application mới trong bài đăng đã chọn; email được phép trùng.
        </p>
        {canManageIntake && (
          <Button
            className="rounded-full"
            onClick={onSubmit}
            isLoading={isPending}
            disabled={!canSubmit}
          >
            <Upload className="mr-2 h-4 w-4" />
            {isPending ? "Đang tiếp nhận..." : `Tiếp nhận ${rows.length} hồ sơ`}
          </Button>
        )}
      </div>
    </PageCard>
  )
}

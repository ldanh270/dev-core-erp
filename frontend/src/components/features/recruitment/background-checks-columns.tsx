import type { IDataTableColumn } from "@/components/common"
import { StatusPill } from "@/components/common"
import { formatDisplayDate } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { CheckCircle2, ChevronRight, Eye, MoreHorizontal, Play, XCircle } from "lucide-react"

const BGC_STATUS_LABELS: Record<string, string> = {
  pending: "Chờ xử lý",
  in_progress: "Đang kiểm tra",
  passed: "Đạt",
  failed: "Không đạt",
  cancelled: "Đã hủy",
}

const BGC_GROUP_LABELS: Record<string, string> = {
  standard: "Tiêu chuẩn",
  executive: "Cấp cao",
  technical: "Kỹ thuật",
}

export interface IUseBackgroundChecksColumnsOptions {
  onViewDetails: (bgc: IBackgroundCheck) => void
  onStart: (id: string) => void
  onComplete: (id: string, passed: boolean) => void
  canStart: boolean
  canComplete: boolean
  isStarting: boolean
  isCompleting: boolean
}

export function getBackgroundChecksColumns({
  onViewDetails,
  onStart,
  onComplete,
  canStart,
  canComplete,
  isStarting,
  isCompleting,
}: IUseBackgroundChecksColumnsOptions): IDataTableColumn<IBackgroundCheck>[] {
  return [
    {
      id: "candidate",
      header: "Ứng viên",
      minWidth: "240px",
      sticky: true,
      cell: (bgc) => (
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => {
            onViewDetails(bgc)
          }}
        >
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
            <span className="text-xs font-semibold text-primary">
              {bgc.candidateName?.charAt(0)?.toUpperCase() ?? "?"}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-foreground text-sm group-hover:text-primary group-hover:underline transition-colors truncate">
              {bgc.candidateName}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-48">
              {bgc.candidateEmail}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "group",
      header: "Nhóm kiểm tra",
      minWidth: "140px",
      cell: (bgc) => (
        <Badge variant="outline" className="rounded-full text-[11px] font-normal">
          {BGC_GROUP_LABELS[bgc.group] || bgc.group}
        </Badge>
      ),
    },
    {
      id: "verifiedBy",
      header: "Người kiểm tra",
      minWidth: "160px",
      cell: (bgc) => (
        <span className="text-sm text-foreground">
          {bgc.checkedBy?.fullName || bgc.verifiedByName || "Nội bộ"}
        </span>
      ),
    },
    {
      id: "status",
      header: "Trạng thái",
      minWidth: "130px",
      cell: (bgc) => {
        let variant: "neutral" | "warning" | "success" | "danger" = "neutral"
        if (bgc.status === "IN_PROGRESS") variant = "warning"
        if (bgc.status === "PASSED") variant = "success"
        if (bgc.status === "FAILED") variant = "danger"
        return <StatusPill label={BGC_STATUS_LABELS[bgc.status] || bgc.status} variant={variant} />
      },
    },
    {
      id: "createdAt",
      header: "Ngày tạo",
      minWidth: "120px",
      cell: (bgc) => (
        <span className="text-xs text-muted-foreground font-mono">
          {formatDisplayDate(bgc.createdAt)}
        </span>
      ),
    },
    {
      id: "completedAt",
      header: "Ngày hoàn thành",
      minWidth: "140px",
      cell: (bgc) => (
        <span className="text-xs text-muted-foreground font-mono">
          {bgc.completedAt ? formatDisplayDate(bgc.completedAt) : "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      minWidth: "90px",
      align: "right",
      cell: (bgc) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => {
              onViewDetails(bgc)
            }}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          {(canStart || canComplete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => {
                    onViewDetails(bgc)
                  }}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Xem chi tiết
                </DropdownMenuItem>

                {bgc.status === "PENDING" && canStart && (
                  <DropdownMenuItem
                    onClick={() => {
                      onStart(bgc.id)
                    }}
                    disabled={isStarting}
                  >
                    <Play className="mr-2 h-4 w-4" />
                    Bắt đầu kiểm tra
                  </DropdownMenuItem>
                )}

                {bgc.status === "IN_PROGRESS" && canComplete && (
                  <>
                    <DropdownMenuItem
                      onClick={() => {
                        onComplete(bgc.id, true)
                      }}
                      disabled={isCompleting}
                      className="text-emerald-600 dark:text-emerald-400"
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Đánh dấu: Đạt
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        onComplete(bgc.id, false)
                      }}
                      disabled={isCompleting}
                      className="text-rose-600 dark:text-rose-400"
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Đánh dấu: Không đạt
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      ),
    },
  ]
}

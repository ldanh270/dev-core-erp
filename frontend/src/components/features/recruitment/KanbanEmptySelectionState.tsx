import { EmptyState } from "@/components/common"

import { FolderKanban } from "lucide-react"

/** Presenter displayed when neither a requisition ID nor job posting ID is targeted. */
export function KanbanEmptySelectionState() {
  return (
    <EmptyState
      icon={FolderKanban}
      title="Chưa chọn yêu cầu tuyển dụng"
      description="Chọn một yêu cầu tuyển dụng hoặc bài đăng để xem và cập nhật tiến độ ứng viên trên Kanban."
      className="py-16"
    />
  )
}

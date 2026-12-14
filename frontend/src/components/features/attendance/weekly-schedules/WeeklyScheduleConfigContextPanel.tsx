import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

import { CalendarClock, Info, Settings2 } from "lucide-react"

/** Context explanatory panel for weekly schedule automated run settings. */
export function WeeklyScheduleConfigContextPanel() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-4 flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
            <Settings2 className="size-4 text-primary" strokeWidth={2} />
          </div>
          <h3 className="text-lg font-medium tracking-tight">Cấu hình hệ thống</h3>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Thiết lập thời điểm hệ thống tự động sinh ca làm việc cho tuần hiện tại. Nhân viên đã được
          gán template lịch tuần sẽ được xử lý tự động.
        </p>
      </div>

      <Separator className="bg-border/50" />

      <div className="flex items-start gap-3">
        <CalendarClock className="mt-0.5 size-4 text-muted-foreground" strokeWidth={2} />
        <div>
          <div className="mb-1 flex items-center gap-1.5">
            <h4 className="text-sm font-medium text-foreground">Tự động hóa</h4>
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="size-3.5 cursor-help text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs text-xs">
                  Job chạy nền mỗi phút. Khi đúng thứ và giờ đã cấu hình, hệ thống sinh ca từ thứ đó
                  đến hết tuần (7 ngày).
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Gán template cho từng nhân viên trong hồ sơ nhân sự. Trang này chỉ cấu hình lịch chạy tự
            động.
          </p>
        </div>
      </div>
    </div>
  )
}

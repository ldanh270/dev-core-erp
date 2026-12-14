import {
  CAPACITY_CONFIDENCE_LEVEL,
  CAPACITY_RISK_LEVEL,
  type CapacityConfidenceLevel,
} from "@/config/rules/capacity-copilot.config"
import type { ICapacityForecastResult } from "@/types/capacity-copilot.types"

import { AlertTriangle, CheckCircle2 } from "lucide-react"

/** Props for the capacity forecast metrics grid. */
export interface IProjectCapacityMetricsGridProps {
  forecast: ICapacityForecastResult
}

const getConfidenceLabel = (confidenceLevel: CapacityConfidenceLevel): string => {
  if (confidenceLevel === CAPACITY_CONFIDENCE_LEVEL.HIGH) return "Cao"
  if (confidenceLevel === CAPACITY_CONFIDENCE_LEVEL.MEDIUM) return "Vừa"
  return "Thấp"
}

/**
 * Presentational summary grid displaying target, predicted, gap, confidence, and capacity hours.
 *
 * @param props - Forecast metrics payload.
 */
export function ProjectCapacityMetricsGrid({ forecast }: IProjectCapacityMetricsGridProps) {
  const riskIcon =
    forecast.riskLevel === CAPACITY_RISK_LEVEL.LOW ? (
      <CheckCircle2 className="size-4 text-primary" />
    ) : (
      <AlertTriangle className="size-4 text-destructive" />
    )

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border p-3 bg-muted/20">
          <span className="text-xs text-muted-foreground">Cam kết (Target)</span>
          <div className="text-lg font-black">{forecast.targetPercent}%</div>
        </div>
        <div className="rounded-lg border border-border p-3 bg-muted/20">
          <span className="text-xs text-muted-foreground">Dự đoán (Predicted)</span>
          <div className="text-lg font-black">{forecast.predictedPercent}%</div>
        </div>
        <div className="rounded-lg border border-border p-3 bg-muted/20">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            {riskIcon}
            Chênh lệch (Gap)
          </span>
          <div className="text-lg font-black">{forecast.percentGap}%</div>
        </div>
        <div className="rounded-lg border border-border p-3 bg-muted/20">
          <span className="text-xs text-muted-foreground">Độ tin cậy (Confidence)</span>
          <div className="text-lg font-black">{getConfidenceLabel(forecast.confidenceLevel)}</div>
        </div>
      </div>

      {forecast.confidenceReasons.length > 0 ? (
        <div className="rounded-lg border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
          {forecast.confidenceReasons.join(" ")}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg border border-border p-3 bg-muted/20">
          <span className="text-muted-foreground">Capacity tuần được chọn (Selected week)</span>
          <div className="text-base font-black">{forecast.totalEffectiveHours} effective hours</div>
        </div>
        <div className="rounded-lg border border-border p-3 bg-muted/20">
          <span className="text-muted-foreground">Năng suất lịch sử (Productivity)</span>
          <div className="text-base font-black">{forecast.productivityRate}% / hour</div>
        </div>
        <div className="rounded-lg border border-border p-3 bg-muted/20">
          <span className="text-muted-foreground">Cần thêm (Needed)</span>
          <div className="text-base font-black">
            {forecast.productivityRate > 0
              ? `${forecast.neededEffectiveHours} effective hours`
              : "Chưa đủ dữ liệu"}
          </div>
        </div>
      </div>
    </>
  )
}

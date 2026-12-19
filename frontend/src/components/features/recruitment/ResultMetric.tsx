/** Props accepted by `ResultMetric`. */
export interface IResultMetricProps {
  label: string
  value: number
}

/** Displays a summary metric tile with count and title. */
export function ResultMetric({ label, value }: IResultMetricProps) {
  return (
    <div className="rounded-xl border border-border bg-muted/20 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  )
}

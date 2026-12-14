import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TYPOGRAPHY } from "@/config/typography.config"

/** Props accepted by `StatCard`. */
export interface IStatCardProps {
  title: string
  value: number | string
  description?: string
  icon: React.ComponentType<{ className?: string }>
  onClick?: () => void
}

/** Metric summary card rendered on the recruitment dashboard. */
export function StatCard({ title, value, description, icon: Icon, onClick }: IStatCardProps) {
  return (
    <Card
      className="cursor-pointer rounded-xl border border-border/60 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className={TYPOGRAPHY.TABLE_HEADER}>{title}</CardTitle>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 transition-transform hover:scale-110">
          <Icon className="h-4.5 w-4.5 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        {description && (
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

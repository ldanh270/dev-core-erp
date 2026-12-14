import { Badge } from "@/components/ui/badge"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { routerNavigate } from "@/lib/router-navigator"

/** Props accepted by `QuickLink`. */
export interface IQuickLinkProps {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  to: string
  count?: number
}

/** Navigation shortcut card displayed on the recruitment dashboard. */
export function QuickLink({ title, description, icon: Icon, to, count }: IQuickLinkProps) {
  return (
    <Card
      className="group cursor-pointer rounded-xl border border-border/60 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
      onClick={() => routerNavigate(to)}
    >
      <CardHeader className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <Icon className="h-5 w-5 text-primary transition-colors group-hover:text-primary-foreground" />
          </div>
          {count !== undefined && count > 0 && (
            <Badge variant="secondary" className="rounded-full text-xs">
              {count}
            </Badge>
          )}
        </div>
        <CardTitle className="mt-3 text-sm font-semibold">{title}</CardTitle>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
    </Card>
  )
}

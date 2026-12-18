import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLocale } from "@/hooks/use-locale"

import { ArrowLeft, Network, Table2 } from "lucide-react"
import { Link } from "react-router-dom"

import { useDatabaseReferenceHeader } from "../hooks/use-database-reference-header"

export interface IDatabaseReferenceHeaderActionsProps {
  activeTab: "tables" | "diagram"
  totalTables: number
  totalColumns: number
  totalRelations: number
  totalEnums: number
  onTabChange: (tab: "tables" | "diagram") => void
}

/**
 * Header actions toolbar: view switcher tabs, schema statistics counters, and ERP navigation button.
 */
export function DatabaseReferenceHeaderActions({
  activeTab,
  totalTables,
  totalColumns,
  totalRelations,
  totalEnums,
  onTabChange,
}: IDatabaseReferenceHeaderActionsProps) {
  const { t } = useLocale()
  const { metricItems, handleTabChange } = useDatabaseReferenceHeader({
    totalTables,
    totalColumns,
    totalRelations,
    totalEnums,
    onTabChange,
  })

  return (
    <div
      data-testid="database-schema-toolbar"
      className="flex flex-wrap items-center gap-2 sm:gap-3"
    >
      {/* View switcher tabs: h-control container with separated pill triggers */}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="h-control gap-1 rounded-control p-1">
          <TabsTrigger
            value="tables"
            className="h-control-sm gap-1.5 rounded-control px-3 text-xs font-medium"
          >
            <Table2 className="size-3.5" />
            {t("security:databaseReference.header.tabs.tables")}
          </TabsTrigger>
          <TabsTrigger
            value="diagram"
            className="h-control-sm gap-1.5 rounded-control px-3 text-xs font-medium"
          >
            <Network className="size-3.5" />
            {t("security:databaseReference.header.tabs.diagram")}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Schema metric counters: unified h-control height equal to Tabs and back-to-ERP button */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {metricItems.map(({ icon: Icon, label, value }) => (
          <Badge
            key={label}
            variant="outline"
            className="h-control gap-1.5 rounded-control px-3.5 text-xs font-medium"
          >
            <Icon className="size-3.5 text-primary" />
            <span>{label}</span>
            <span className="font-semibold text-foreground">{value}</span>
          </Badge>
        ))}
      </div>

      {/* ERP navigation button with unified h-control height */}
      <Button asChild variant="outline" className="px-3.5 text-xs font-medium">
        <Link to="/">
          <ArrowLeft className="mr-1.5 size-3.5" />
          {t("security:databaseReference.header.backToErp")}
        </Link>
      </Button>
    </div>
  )
}

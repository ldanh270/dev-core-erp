import {
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
  getTableColWidthPx,
} from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { getProjectStatusLabel, getProjectStatusVariant } from "@/config/entities/project.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IProject } from "@/types/project.types"

import { useMemo } from "react"

/**
 * Generates table column definitions for the projects directory table.
 */
export function useProjectListColumns() {
  const { t } = useLocale()

  return useMemo<IDataTableColumn<IProject>[]>(
    () => [
      {
        id: "name",
        header: t("project:coreDashboard.list.colName"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        sticky: true,
        cell: (project) => (
          <div className="flex flex-col">
            <span
              className={cn(
                TYPOGRAPHY.CELL_PRIMARY,
                "font-medium hover:text-primary transition-colors",
              )}
            >
              {project.name}
            </span>
            {project.description && (
              <span className={cn(TYPOGRAPHY.CELL_SECONDARY, "truncate max-w-xs")}>
                {project.description}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "teamLeader",
        header: t("project:coreDashboard.list.colTeamLeader"),
        width: getTableColWidthPx("EMPLOYEE"),
        minWidth: `${TABLE_COL_WIDTH.EMPLOYEE}px`,
        cell: (project) => (
          <span className={TYPOGRAPHY.CELL_PRIMARY}>
            {project.teamLeader?.fullName || t("project:coreDashboard.list.unassigned")}
          </span>
        ),
      },
      {
        id: "status",
        header: t("project:coreDashboard.list.colStatus"),
        width: getTableColWidthPx("STATUS"),
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        align: "center",
        cell: (project) => (
          <StatusPill
            label={getProjectStatusLabel(project.status)}
            variant={getProjectStatusVariant(project.status)}
          />
        ),
      },
      {
        id: "techStack",
        header: t("project:coreDashboard.list.colTechStack"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        cell: (project) => (
          <div className="flex flex-wrap gap-1 items-center">
            {project.techStack && project.techStack.length > 0 ? (
              project.techStack.map((tech) => (
                <Badge
                  key={tech}
                  variant="outline"
                  className="text-[10px] uppercase font-bold tracking-wider py-0 px-1.5 rounded-full bg-background"
                >
                  {tech}
                </Badge>
              ))
            ) : (
              <span className={TYPOGRAPHY.CELL_SECONDARY}>
                {t("project:coreDashboard.list.none")}
              </span>
            )}
          </div>
        ),
      },
    ],
    [t],
  )
}

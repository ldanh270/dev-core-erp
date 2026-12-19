import { CardsGrid } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import type { IProject } from "@/types/project.types"

import type { ReactNode } from "react"

import { Folder } from "lucide-react"

import { ProjectCard } from "./ProjectCard"

export interface IProjectGridCardsProps {
  projects: IProject[]
  isLoading: boolean
  currentUserId?: string
  hasAnyPermission: (permissions: string[]) => boolean
  onSelectProject: (projectId: string) => void
  maxHeight?: string
  maxItems?: number
  gridColsClassName?: string
  action?: ReactNode
  className?: string
}

/** Grid card visualization of active projects powered by universal CardsGrid. */
export function ProjectGridCards({
  projects,
  isLoading,
  currentUserId,
  hasAnyPermission,
  onSelectProject,
  maxHeight,
  maxItems,
  gridColsClassName,
  action,
  className,
}: IProjectGridCardsProps) {
  const { t } = useLocale()
  const visibleProjects = maxItems ? projects.slice(0, maxItems) : projects

  return (
    <div className={className ? `shrink-0 space-y-3 ${className}` : "shrink-0 space-y-3"}>
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="rounded-full bg-primary/10 p-2 text-primary">
            <Folder className="size-4" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-bold text-sm text-foreground">
              {t("project:coreDashboard.dashboard.myProjectsTitle", { count: projects.length })}
            </h3>
            <p className="truncate text-xs text-muted-foreground">
              {t("project:coreDashboard.dashboard.myProjectsDescription")}
            </p>
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      <CardsGrid<IProject>
        items={visibleProjects}
        isLoading={isLoading}
        loadingCount={maxItems ?? 3}
        minItemWidth={280}
        maxHeight={maxHeight}
        gridColsClassName={gridColsClassName}
        gapClassName="gap-3.5"
        keyExtractor={(p) => p.id}
        emptyState={{
          icon: Folder,
          title: t("project:coreDashboard.dashboard.emptyProjectsTitle"),
          description: t("project:coreDashboard.dashboard.emptyProjectsDescription"),
        }}
        renderItem={(proj) => (
          <ProjectCard
            project={proj}
            currentUserId={currentUserId}
            hasAnyPermission={hasAnyPermission}
            onSelectProject={onSelectProject}
          />
        )}
      />
    </div>
  )
}

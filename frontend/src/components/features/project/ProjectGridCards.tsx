import { CardsGrid } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import type { IProject } from "@/types/project.types"

import { Folder } from "lucide-react"

import { ProjectCard } from "./ProjectCard"

export interface IProjectGridCardsProps {
  projects: IProject[]
  isLoading: boolean
  currentUserId?: string
  hasAnyPermission: (permissions: string[]) => boolean
  onSelectProject: (projectId: string) => void
}

/** Grid card visualization of active projects powered by universal CardsGrid. */
export function ProjectGridCards({
  projects,
  isLoading,
  currentUserId,
  hasAnyPermission,
  onSelectProject,
}: IProjectGridCardsProps) {
  const { t } = useLocale()

  return (
    <div className="shrink-0 space-y-2">
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <div className="rounded-full bg-primary/10 p-2 text-primary">
          <Folder className="size-4" />
        </div>
        <div>
          <h3 className="font-bold text-sm text-foreground">
            {t("project:coreDashboard.dashboard.myProjectsTitle", { count: projects.length })}
          </h3>
          <p className="text-xs text-muted-foreground">
            {t("project:coreDashboard.dashboard.myProjectsDescription")}
          </p>
        </div>
      </div>

      <CardsGrid<IProject>
        items={projects}
        isLoading={isLoading}
        loadingCount={3}
        minItemWidth={280}
        maxHeight="160px"
        gapClassName="gap-4"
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

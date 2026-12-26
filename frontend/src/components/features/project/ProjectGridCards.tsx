import { CardsGrid, type ISectionHeaderLinkAction, PageCard } from "@/components/common"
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
  maxHeight?: string
  maxItems?: number
  gridColsClassName?: string
  actionLink?: ISectionHeaderLinkAction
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
  actionLink,
  className,
}: IProjectGridCardsProps) {
  const { t } = useLocale()
  const visibleProjects = maxItems ? projects.slice(0, maxItems) : projects

  return (
    <PageCard
      padding="sm"
      title={t("project:coreDashboard.dashboard.myProjectsTitle")}
      count={projects.length}
      headerActionLink={actionLink}
      className={className}
      bodyClassName="flex min-h-0 flex-col overflow-y-auto"
    >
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
    </PageCard>
  )
}

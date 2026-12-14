import { CardsGrid } from "@/components/common"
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
  return (
    <div className="shrink-0 space-y-2">
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <div className="rounded-full bg-primary/10 p-2 text-primary">
          <Folder className="size-4" />
        </div>
        <div>
          <h3 className="font-bold text-sm text-foreground">Dự án của tôi ({projects.length})</h3>
          <p className="text-xs text-muted-foreground">Các dự án bạn tham gia hoặc quản lý</p>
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
          title: "Chưa có dự án nào",
          description: "Bạn chưa được tham gia vào dự án nào.",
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

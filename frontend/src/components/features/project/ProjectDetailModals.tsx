import { AddMemberModal } from "@/components/features/project/AddMemberModal"
import { EditMemberModal } from "@/components/features/project/EditMemberModal"
import { EditProjectModal } from "@/components/features/project/EditProjectModal"
import { ProjectTaskGeneratorModal } from "@/components/features/project/ProjectTaskGeneratorModal"
import type { IEmployee } from "@/types/employee.types"
import type { IProject, IProjectMember } from "@/types/project.types"

import React from "react"

export interface IProjectDetailModalsProps {
  projectId: string
  project: IProject
  projectMembers: IProjectMember[]
  allEmployees: IEmployee[]
  isOpenMemberModal: boolean
  onOpenMemberModalChange: (open: boolean) => void
  editingMember: IProjectMember | null
  onEditingMemberChange: (member: IProjectMember | null) => void
  isOpenEditProjectModal: boolean
  onOpenEditProjectModalChange: (open: boolean) => void
  isAiDecomposeOpen: boolean
  onAiDecomposeOpenChange: (open: boolean) => void
}

/**
 * Presenter component that encapsulates all modals for the Project Detail page.
 */
export const ProjectDetailModals: React.FC<IProjectDetailModalsProps> = ({
  projectId,
  project,
  projectMembers,
  allEmployees,
  isOpenMemberModal,
  onOpenMemberModalChange,
  editingMember,
  onEditingMemberChange,
  isOpenEditProjectModal,
  onOpenEditProjectModalChange,
  isAiDecomposeOpen,
  onAiDecomposeOpenChange,
}) => {
  return (
    <>
      <AddMemberModal
        isOpen={isOpenMemberModal}
        onOpenChange={onOpenMemberModalChange}
        projectId={projectId}
        members={projectMembers}
        allEmployees={allEmployees}
        teamLeaderId={project.teamLeaderId}
      />

      <EditMemberModal
        isOpen={Boolean(editingMember)}
        onOpenChange={(open) => {
          if (!open) onEditingMemberChange(null)
        }}
        projectId={projectId}
        member={editingMember}
        allEmployees={allEmployees}
      />

      <EditProjectModal
        isOpen={isOpenEditProjectModal}
        onOpenChange={onOpenEditProjectModalChange}
        projectId={projectId}
        project={project}
        allEmployees={allEmployees}
      />

      <ProjectTaskGeneratorModal
        projectId={projectId}
        isOpen={isAiDecomposeOpen}
        onOpenChange={onAiDecomposeOpenChange}
      />
    </>
  )
}

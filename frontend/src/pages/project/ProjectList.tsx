import { DataTablePage } from "@/components/common"
import { ProjectCreateModal } from "@/components/features/project/ProjectCreateModal"
import { useProjectListColumns } from "@/components/features/project/use-project-list-columns"
import {
  PROJECT_STATUS_TABS,
  useProjectListManagement,
} from "@/hooks/project/use-project-list-management"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import type { IProject } from "@/types/project.types"

import { Plus } from "lucide-react"

/**
 * Standardized Project List dashboard.
 * Thin declarative composition shell powered by DataTablePage and useProjectListManagement hook.
 */
export default function ProjectList() {
  const { t } = useLocale()
  const {
    projects,
    employees,
    trackersList,
    isLoading,
    isFetching,
    isManager,
    totalItems,
    totalPages,
    currentPage,
    pageSize,
    searchTerm,
    statusFilter,
    isOpenCreateModal,
    setIsOpenCreateModal,
    handleTabChange,
    handleTabHover,
    handleSearch,
    handlePageChange,
    handleLimitChange,
  } = useProjectListManagement()

  const columns = useProjectListColumns()

  return (
    <>
      <DataTablePage<IProject>
        title={t("project:coreDashboard.list.title")}
        description={t("project:coreDashboard.list.description")}
        density="compact"
        primaryAction={
          isManager
            ? {
                label: t("project:coreDashboard.list.createButton"),
                icon: Plus,
                onClick: () => setIsOpenCreateModal(true),
              }
            : undefined
        }
        tabs={{
          items: PROJECT_STATUS_TABS.map((tab) => ({ id: tab.id, label: tab.label })),
          activeTab: statusFilter,
          onTabChange: handleTabChange,
          onTabHover: handleTabHover,
        }}
        search={{
          placeholder: t("project:coreDashboard.list.searchPlaceholder"),
          value: searchTerm,
          onSearch: handleSearch,
        }}
        columns={columns}
        data={projects}
        keyExtractor={(project) => project.id}
        isLoading={isLoading}
        isFetching={isFetching}
        onRowClick={(project) => routerNavigate(`/project/${project.id}`)}
        pagination={{
          currentPage,
          totalPages,
          totalItems,
          itemsPerPage: pageSize,
          onPageChange: handlePageChange,
          onItemsPerPageChange: handleLimitChange,
        }}
      />

      <ProjectCreateModal
        isOpen={isOpenCreateModal}
        onClose={() => setIsOpenCreateModal(false)}
        employees={employees}
        trackersList={trackersList}
      />
    </>
  )
}

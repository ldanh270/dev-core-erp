import { AppDrawer, StatusPill } from "@/components/common"
import { ContractList } from "@/components/features/employee-contract/ContractList"
import { ContractModal } from "@/components/features/employee-contract/ContractModal"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  getEmployeeStatusLabel,
  getEmployeeStatusVariant,
  getEmployeeTypeLabel,
  getRoleLabel,
  getWorkScheduleTypeLabel,
} from "@/config/entities/employee.config"
import { useEmployee } from "@/hooks/employees/queries/use-employee-query"
import { useEmployeeContractActions } from "@/hooks/employees/use-employee-contract-actions"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IContract } from "@/types/employee-contract.types"
import type { IEmployee } from "@/types/employee.types"
import { formatDateWithOptions } from "@/utils/formatters"

import {
  Briefcase,
  Building,
  Calendar,
  FileText,
  Hash,
  Mail,
  MapPin,
  Phone,
  Plus,
  User,
} from "lucide-react"

interface IEmployeeDetailsDrawerProps {
  employeeId: string | null
  onClose: () => void
  onEdit?: (employee: IEmployee) => void
}

function formatDate(dateStr: string | null | undefined, _dateLocale: string, emptyLabel: string) {
  if (!dateStr) return emptyLabel
  return formatDateWithOptions(dateStr, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

/**
 * Renders the slide-over employee detail drawer displaying profile, contract, and role overview.
 */
export function EmployeeDetailsDrawer({ employeeId, onClose }: IEmployeeDetailsDrawerProps) {
  const { t } = useLocale()
  const { data: employee, isLoading, error } = useEmployee(employeeId || "")
  const {
    isContractModalOpen,
    contractModalMode,
    selectedContract,
    handleCreateContract,
    handleEditContract,
    handleRenewContract,
    handleTerminateContract,
    handleSignContract,
    handleCloseModal,
  } = useEmployeeContractActions()

  return (
    <AppDrawer isOpen={!!employeeId} onClose={onClose}>
      {isLoading && (
        <div className="p-8 space-y-8 animate-in fade-in duration-300 mt-6">
          <div className="flex gap-4 items-center">
            <Skeleton className="size-20  rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full col-span-2 rounded-xl" />
          </div>
        </div>
      )}

      {!isLoading && (error || (!employee && employeeId)) && (
        <div className="p-8 flex flex-col items-center justify-center text-center h-full">
          <h2 className="text-lg font-medium text-destructive mb-1">
            {t("employees:directoryWizard.detailsDrawer.loadErrorTitle")}
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            {t("employees:directoryWizard.detailsDrawer.loadErrorDescription")}
          </p>
          <Button onClick={onClose} variant="outline" size="sm">
            {t("employees:directoryWizard.detailsDrawer.close")}
          </Button>
        </div>
      )}

      {!isLoading && employee && (
        <div className="animate-in fade-in duration-300">
          <EmployeeDrawerHeader employee={employee} />

          <div className="p-10 space-y-8">
            <EmployeeOrganizationSection employee={employee} />

            <EmployeeContractsSection
              employeeId={employee.id}
              onCreateContract={handleCreateContract}
              onEditContract={handleEditContract}
              onRenewContract={handleRenewContract}
              onTerminateContract={handleTerminateContract}
              onSignContract={handleSignContract}
            />

            <EmployeeContactAndBioSection employee={employee} />
          </div>
        </div>
      )}

      {employee && (
        <ContractModal
          isOpen={isContractModalOpen}
          onClose={handleCloseModal}
          employeeId={employee.id}
          mode={contractModalMode}
          contract={selectedContract}
        />
      )}
    </AppDrawer>
  )
}

function EmployeeDrawerHeader({ employee }: { employee: IEmployee }) {
  useLocale()

  return (
    <div className="px-10 pt-14 pb-8 bg-muted/20 border-b border-border">
      <div className="flex flex-col sm:row gap-6 items-start sm:items-center">
        <div className="size-24  rounded-full bg-background border border-border flex items-center justify-center overflow-hidden shrink-0 shadow-sm relative">
          {employee.avatar?.url ? (
            <img
              src={employee.avatar.url}
              alt={employee.fullName}
              className="size-full  object-cover"
            />
          ) : (
            <User size={32} className="text-muted-foreground" strokeWidth={1.5} />
          )}
        </div>
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {employee.fullName}
            </h2>
          </div>
          <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
            <span className="font-mono bg-background border border-border px-1.5 py-0.5 rounded text-[11px]">
              {employee?.id ? employee.id.slice(-6).toUpperCase() : "—"}
            </span>
            <span>@{employee.username}</span>
          </div>
          <div className="pt-2">
            <StatusPill
              label={getEmployeeStatusLabel(employee.status)}
              variant={getEmployeeStatusVariant(employee.status)}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function EmployeeOrganizationSection({ employee }: { employee: IEmployee }) {
  const { t } = useLocale()

  return (
    <section>
      <h3 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        {t("employees:directoryWizard.detailsDrawer.organization.title")}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border border-border rounded-xl p-4 bg-card">
          <div className="flex items-center gap-2.5 text-muted-foreground mb-1.5">
            <Briefcase size={14} />
            <span className="text-[12px] font-medium">
              {t("employees:directoryWizard.detailsDrawer.organization.position")}
            </span>
          </div>
          <div className="text-[14px] text-foreground font-medium pl-6">
            {employee.position || "—"}
          </div>
        </div>

        <div className="border border-border rounded-xl p-4 bg-card">
          <div className="flex items-center gap-2.5 text-muted-foreground mb-1.5">
            <User size={14} />
            <span className="text-[12px] font-medium">
              {t("employees:directoryWizard.detailsDrawer.organization.systemRole")}
            </span>
          </div>
          <div className="text-[14px] text-foreground font-medium pl-6 capitalize">
            {employee.role ? getRoleLabel(employee.role) : "—"}
          </div>
        </div>

        <div className="border border-border rounded-xl p-4 bg-card">
          <div className="flex items-center gap-2.5 text-muted-foreground mb-1.5">
            <Building size={14} />
            <span className="text-[12px] font-medium">
              {t("employees:directoryWizard.detailsDrawer.organization.employeeType")}
            </span>
          </div>
          <div className="text-[14px] text-foreground font-medium pl-6">
            {getEmployeeTypeLabel(employee.employeeType)}
          </div>
        </div>

        <div className="border border-border rounded-xl p-4 bg-card">
          <div className="flex items-center gap-2.5 text-muted-foreground mb-1.5">
            <Building size={14} />
            <span className="text-[12px] font-medium">
              {t("employees:directoryWizard.detailsDrawer.organization.workSchedule")}
            </span>
          </div>
          <div className="text-[14px] text-foreground font-medium pl-6">
            {getWorkScheduleTypeLabel(employee.workScheduleType)}
          </div>
        </div>
      </div>
    </section>
  )
}

function EmployeeContractsSection({
  employeeId,
  onCreateContract,
  onEditContract,
  onRenewContract,
  onTerminateContract,
  onSignContract,
}: {
  employeeId: string
  onCreateContract: () => void
  onEditContract: (contract: IContract) => void
  onRenewContract: (contract: IContract) => void
  onTerminateContract: (contract: IContract) => void
  onSignContract: (contract: IContract) => void
}) {
  const { t } = useLocale()

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <FileText size={15} /> {t("employees:directoryWizard.detailsDrawer.contracts.title")}
        </h3>
        <Button
          size="sm"
          variant="outline"
          onClick={onCreateContract}
          className="rounded-full text-xs h-8 gap-1 border-border"
        >
          <Plus size={14} /> {t("employees:directoryWizard.detailsDrawer.contracts.createButton")}
        </Button>
      </div>
      <ContractList
        employeeId={employeeId}
        onEdit={onEditContract}
        onRenew={onRenewContract}
        onTerminate={onTerminateContract}
        onCreateContract={onCreateContract}
        onSign={onSignContract}
      />
    </section>
  )
}

function EmployeeContactAndBioSection({ employee }: { employee: IEmployee }) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  const emptyDateLabel = t("employees:directoryWizard.detailsDrawer.notUpdated")

  return (
    <>
      <section>
        <h3 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          {t("employees:directoryWizard.detailsDrawer.contact.title")}
        </h3>
        <div className="border border-border rounded-xl bg-card overflow-hidden divide-y divide-border">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Mail size={16} strokeWidth={1.5} />
              <span className="text-[13px]">
                {t("employees:directoryWizard.detailsDrawer.contact.email")}
              </span>
            </div>
            <span className="text-[14px] font-medium">{employee.email}</span>
          </div>
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Phone size={16} strokeWidth={1.5} />
              <span className="text-[13px]">
                {t("employees:directoryWizard.detailsDrawer.contact.phone")}
              </span>
            </div>
            <span className="text-[14px] font-medium">{employee.phone || "—"}</span>
          </div>
          <div className="p-4 flex flex-col gap-2">
            <div className="flex items-center gap-3 text-muted-foreground">
              <MapPin size={16} strokeWidth={1.5} />
              <span className="text-[13px]">
                {t("employees:directoryWizard.detailsDrawer.contact.permanentAddress")}
              </span>
            </div>
            <span className="text-sm/snug font-medium pl-7 ">{employee.address || "—"}</span>
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          {t("employees:directoryWizard.detailsDrawer.bio.title")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="border border-border rounded-xl p-4 bg-card flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Calendar size={14} />
              <span className="text-[12px] font-medium">
                {t("employees:directoryWizard.detailsDrawer.bio.dateOfBirth")}
              </span>
            </div>
            <div className="text-[14px] text-foreground font-medium">
              {formatDate(employee.dateOfBirth, dateLocale, emptyDateLabel)}
            </div>
          </div>
          <div className="border border-border rounded-xl p-4 bg-card flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Hash size={14} />
              <span className="text-[12px] font-medium">
                {t("employees:directoryWizard.detailsDrawer.bio.nationalId")}
              </span>
            </div>
            <div className="text-[14px] text-foreground font-medium font-mono">
              {employee.nationalId || "—"}
            </div>
          </div>
          <div className="border border-border rounded-xl p-4 bg-card flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Calendar size={14} />
              <span className="text-[12px] font-medium">
                {t("employees:directoryWizard.detailsDrawer.bio.startDate")}
              </span>
            </div>
            <div className="text-[14px] text-foreground font-medium">
              {formatDate(employee.startDate, dateLocale, emptyDateLabel)}
            </div>
          </div>
          <div className="border border-border rounded-xl p-4 bg-card flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Calendar size={14} />
              <span className="text-[12px] font-medium">
                {t("employees:directoryWizard.detailsDrawer.bio.contractEndDate")}
              </span>
            </div>
            <div className="text-[14px] text-foreground font-medium">
              {formatDate(employee.endDate, dateLocale, emptyDateLabel)}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

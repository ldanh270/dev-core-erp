import {
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
  getTableColWidthPx,
  useConfirm,
} from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  CONTRACT_STATUS,
  getContractStatusLabel,
  getContractStatusVariant,
  getContractTypeLabel,
} from "@/config/entities/employee-contract.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import { formatCurrency } from "@/lib/utils"
import type { IContract } from "@/types/employee-contract.types"
import { formatDate as formatLocalizedDate } from "@/utils/formatters"

import { useMemo } from "react"

import { MoreHorizontal } from "lucide-react"

const formatDate = (dateStr: string | null | undefined, _dateLocale: string) => {
  if (!dateStr) return "—"
  return formatLocalizedDate(dateStr)
}

interface IUseContractsColumnsProps {
  confirm: ReturnType<typeof useConfirm>
  onEdit: (contract: IContract) => void
  onRenew: (contract: IContract) => void
  onTerminate: (contract: IContract) => void
  onSignContract: (contract: IContract, confirmFn: ReturnType<typeof useConfirm>) => Promise<void>
}

/**
 * Builds memoized TanStack Table column definitions and row actions for the employment contracts table.
 */
export function useContractsColumns({
  confirm,
  onEdit,
  onRenew,
  onTerminate,
  onSignContract,
}: IUseContractsColumnsProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return useMemo<IDataTableColumn<IContract>[]>(
    () => [
      {
        id: "contractNumber",
        header: t("employees:contractsInsurance.contractsTable.columns.contractNumber"),
        width: getTableColWidthPx("CODE"),
        minWidth: `${TABLE_COL_WIDTH.CODE}px`,
        sticky: true,
        cell: (contract) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-muted text-muted-foreground inline-block">
            {contract.contractNumber}
          </span>
        ),
      },
      {
        id: "title",
        header: t("employees:contractsInsurance.contractsTable.columns.title"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        cell: (contract) => (
          <span className="text-xs font-medium text-foreground truncate max-w-50 inline-block">
            {contract.title || "—"}
          </span>
        ),
      },
      {
        id: "contractType",
        header: t("employees:contractsInsurance.contractsTable.columns.contractType"),
        width: getTableColWidthPx("TYPE"),
        minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
        cell: (contract) => (
          <span className="text-xs font-medium text-foreground">
            {getContractTypeLabel(contract.contractType)}
          </span>
        ),
      },
      {
        id: "salary",
        header: t("employees:contractsInsurance.contractsTable.columns.salary"),
        align: "right",
        width: getTableColWidthPx("CURRENCY"),
        minWidth: `${TABLE_COL_WIDTH.CURRENCY}px`,
        cell: (contract) => (
          <span className="font-semibold text-xs text-foreground tabular-nums whitespace-nowrap">
            {formatCurrency(contract.salary)}
          </span>
        ),
      },
      {
        id: "startDate",
        header: t("employees:contractsInsurance.contractsTable.columns.startDate"),
        width: getTableColWidthPx("DATE"),
        minWidth: `${TABLE_COL_WIDTH.DATE}px`,
        cell: (contract) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDate(contract.startDate, dateLocale)}
          </span>
        ),
      },
      {
        id: "endDate",
        header: t("employees:contractsInsurance.contractsTable.columns.endDate"),
        width: getTableColWidthPx("DATE"),
        minWidth: `${TABLE_COL_WIDTH.DATE}px`,
        cell: (contract) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDate(contract.endDate, dateLocale)}
          </span>
        ),
      },
      {
        id: "status",
        header: t("employees:contractsInsurance.contractsTable.columns.status"),
        width: getTableColWidthPx("STATUS"),
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        align: "center",
        cell: (contract) => (
          <StatusPill
            label={getContractStatusLabel(contract.status)}
            variant={getContractStatusVariant(contract.status)}
          />
        ),
      },
      {
        id: "actions",
        header: t("employees:contractsInsurance.contractsTable.columns.actions"),
        align: "center",
        width: getTableColWidthPx("ACTIONS"),
        minWidth: `${TABLE_COL_WIDTH.ACTIONS}px`,
        cell: (contract) => (
          <div className="flex justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label={t("employees:contractsInsurance.contractsTable.columns.actions")}
                >
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 rounded-xl">
                <DropdownMenuItem
                  onClick={() => {
                    onEdit(contract)
                  }}
                  className="cursor-pointer"
                >
                  {t("employees:contractsInsurance.contractsTable.actions.edit")}
                </DropdownMenuItem>
                {contract.status === CONTRACT_STATUS.ACTIVE && (
                  <DropdownMenuItem
                    onClick={() => {
                      onTerminate(contract)
                    }}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    {t("employees:contractsInsurance.contractsTable.actions.terminate")}
                  </DropdownMenuItem>
                )}
                {contract.status === CONTRACT_STATUS.PENDING_SIGNATURE && (
                  <DropdownMenuItem
                    onClick={() => {
                      void onSignContract(contract, confirm)
                    }}
                    className="cursor-pointer text-primary font-medium focus:text-primary"
                  >
                    {t("employees:contractsInsurance.contractsTable.actions.sign")}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => {
                    onRenew(contract)
                  }}
                  className="cursor-pointer"
                >
                  {t("employees:contractsInsurance.contractsTable.actions.renew")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    [confirm, dateLocale, onEdit, onRenew, onSignContract, onTerminate, t],
  )
}

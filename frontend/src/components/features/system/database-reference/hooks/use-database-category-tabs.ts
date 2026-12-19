import type { IDataTableTabItem } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import { useMemo } from "react"

import {
  Clock,
  Coins,
  Database,
  FolderKanban,
  ShieldCheck,
  Sliders,
  UserPlus,
  Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import type { IModuleDef } from "../database-reference.types"

// Icon component lookup mapping matching schema generator icon strings.
const MODULE_ICON_MAP = new Map<string, LucideIcon>([
  ["Users", Users],
  ["Clock", Clock],
  ["BadgeDollarSign", Coins],
  ["FolderKanban", FolderKanban],
  ["UserPlus", UserPlus],
  ["ShieldCheck", ShieldCheck],
  ["Sliders", Sliders],
])

export interface IUseDatabaseCategoryTabsParams {
  modules: IModuleDef[]
  totalTables: number
}

/**
 * Custom hook converting database schema modules into standardized DataTableTabItem array.
 */
export function useDatabaseCategoryTabs({
  modules,
  totalTables,
}: IUseDatabaseCategoryTabsParams): IDataTableTabItem[] {
  const { t } = useLocale()

  return useMemo<IDataTableTabItem[]>(() => {
    const getModuleLabel = (moduleDef: IModuleDef): string => {
      switch (moduleDef.id) {
        case "HRM":
          return t("security:databaseReference.modules.hrm")
        case "ATTENDANCE":
          return t("security:databaseReference.modules.attendance")
        case "PAYROLL":
          return t("security:databaseReference.modules.payroll")
        case "PROJECT":
          return t("security:databaseReference.modules.project")
        case "RECRUITMENT":
          return t("security:databaseReference.modules.recruitment")
        case "SECURITY":
          return t("security:databaseReference.modules.security")
        case "SYSTEM":
          return t("security:databaseReference.modules.system")
        default:
          return moduleDef.name.split(" ")[0]
      }
    }

    return [
      {
        id: "ALL",
        label: t("security:databaseReference.modules.all"),
        count: totalTables,
        icon: Database,
      },
      ...modules.map((m) => ({
        id: m.id,
        label: getModuleLabel(m),
        count: m.tableCount,
        icon: MODULE_ICON_MAP.get(m.icon) ?? Sliders,
      })),
    ]
  }, [modules, totalTables, t])
}

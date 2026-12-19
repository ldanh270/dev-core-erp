import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import {
  type IEmployeeType,
  type IWorkScheduleType,
  ROLE,
  WORK_SCHEDULE_TYPE,
} from "@/config/entities/employee.config"
import { PERSONAL_TAB, PERSONAL_TAB_LABELS } from "@/config/entities/personal.config"
import { ROUTES } from "@/config/routes.config"
import { i18n } from "@/i18n"

import {
  BrainCircuit,
  Briefcase,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ChartNoAxesColumn,
  CircleDollarSign,
  FilePlus2,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Settings2,
  ShieldCheck,
  Upload,
  UserCheck,
  Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

export type SubsystemId =
  | "dashboard"
  | "hrm"
  | "application"
  | "attendance"
  | "payroll"
  | "asset"
  | "recruitment"
  | "training"
  | "security"
  | "settings"
  | "project"
  | "chat"

export interface INavItem {
  name: string
  path: string
  icon: LucideIcon
  roles?: string[]
  employeeTypes?: IEmployeeType[]
  workScheduleTypes?: IWorkScheduleType[]
  permissions?: string[]
  subItems?: { name: string; path: string; icon?: LucideIcon }[]
}

export interface ISubsystemConfig {
  id: SubsystemId
  name: string
  description: string
  icon: LucideIcon
  routePrefix: string
  sidebarItems: INavItem[]
  permissions?: string[]
}

/** Baseline permission that distinguishes payroll administration from personal payslips.
 * Users without this permission are redirected to ROUTES.PAYROLL.MY_PAYSLIPS instead of
 * the payroll list — the subsystem stays visible so self-service payslip access is preserved. */
export const PAYROLL_SUBSYSTEM_PERMISSION = "payroll.read"

/** Baseline permission required for personal and administrative attendance history.
 * Users without this permission land on the shared holiday calendar when entering
 * the Attendance subsystem; users with it but without the admin role land on their
 * own attendance summary. Admins get the full dashboard. */
export const ATTENDANCE_SUBSYSTEM_PERMISSION = "attendance.read"

export const SUBSYSTEMS: ISubsystemConfig[] = [
  {
    id: "dashboard",
    get name(): string {
      return i18n.t("navigation:subsystems.dashboard.name")
    },
    get description(): string {
      return i18n.t("navigation:subsystems.dashboard.description")
    },
    icon: LayoutDashboard,
    routePrefix: ROUTES.DASHBOARD,
    sidebarItems: [
      {
        get name(): string {
          return i18n.t("navigation:items.dashboardOverview")
        },
        path: ROUTES.DASHBOARD,
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: "hrm",
    get name(): string {
      return i18n.t("navigation:subsystems.hrm.name")
    },
    get description(): string {
      return i18n.t("navigation:subsystems.hrm.description")
    },
    icon: Users,
    routePrefix: ROUTES.HRM.BASE,
    sidebarItems: [
      {
        get name(): string {
          return i18n.t("navigation:items.hrmEmployees")
        },
        path: ROUTES.HRM.EMPLOYEES,
        icon: Users,
        permissions: ["employee.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.hrmContracts")
        },
        path: ROUTES.HRM.CONTRACTS,
        icon: FileText,
        permissions: ["employee.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.hrmInsurance")
        },
        path: ROUTES.HRM.INSURANCE,
        icon: ShieldCheck,
        permissions: ["employee.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.hrmActivityLogs")
        },
        path: ROUTES.HRM.ACTIVITY_LOGS,
        icon: FileText,
        permissions: ["audit.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.hrmSecurityDashboard")
        },
        path: ROUTES.HRM.DASHBOARD,
        icon: ShieldCheck,
        permissions: ["security.read"],
      },
    ],
  },
  {
    id: "application",
    get name(): string {
      return i18n.t("navigation:subsystems.application.name")
    },
    get description(): string {
      return i18n.t("navigation:subsystems.application.description")
    },
    icon: FileText,
    routePrefix: ROUTES.APPLICATION.BASE,
    sidebarItems: [
      {
        get name(): string {
          return PERSONAL_TAB_LABELS[PERSONAL_TAB.APPLICATIONS]
        },
        path: ROUTES.APPLICATION.MY_APPLICATIONS,
        icon: FileText,
      },
      {
        get name(): string {
          return i18n.t("navigation:items.appLeaves")
        },
        path: ROUTES.APPLICATION.LEAVES,
        icon: CalendarDays,
      },
      {
        get name(): string {
          return i18n.t("navigation:items.appManage")
        },
        path: ROUTES.APPLICATION.MANAGE,
        icon: UserCheck,
      },
      {
        get name(): string {
          return i18n.t("navigation:items.appAll")
        },
        path: ROUTES.APPLICATION.ALL,
        icon: FilePlus2,
        permissions: ["application.read"],
        subItems: Object.values(APPLICATION_TYPES).map((appType) => ({
          get name(): string {
            return appType.DESCRIPTION
          },
          path: `${ROUTES.APPLICATION.ALL}?type=${appType.LABEL}`,
        })),
      },
    ],
  },
  {
    id: "attendance",
    get name(): string {
      return i18n.t("navigation:subsystems.attendance.name")
    },
    get description(): string {
      return i18n.t("navigation:subsystems.attendance.description")
    },
    icon: CalendarClock,
    routePrefix: ROUTES.ATTENDANCE.BASE,
    sidebarItems: [
      {
        get name(): string {
          return PERSONAL_TAB_LABELS[PERSONAL_TAB.SCHEDULE]
        },
        path: ROUTES.ATTENDANCE.MY_SCHEDULE,
        icon: CalendarClock,
      },
      {
        get name(): string {
          return PERSONAL_TAB_LABELS[PERSONAL_TAB.AVAILABILITY]
        },
        path: ROUTES.ATTENDANCE.MY_AVAILABILITY,
        icon: CalendarRange,
        workScheduleTypes: [WORK_SCHEDULE_TYPE.PART_TIME],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.attDashboard")
        },
        path: ROUTES.ATTENDANCE.DASHBOARD,
        icon: ChartNoAxesColumn,
        permissions: ["attendance.read"],
        roles: [ROLE.ADMIN],
      },
      {
        // Self-service summary is available to every employee with personal attendance access.
        get name(): string {
          return i18n.t("navigation:items.attSummary")
        },
        path: ROUTES.ATTENDANCE.SUMMARY,
        icon: UserCheck,
        permissions: ["attendance.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.attWorkSchedules")
        },
        path: ROUTES.ATTENDANCE.WORK_SCHEDULES,
        icon: CalendarDays,
        permissions: ["attendance.update"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.attPartTimeAvailability")
        },
        path: ROUTES.ATTENDANCE.PART_TIME_AVAILABILITY,
        icon: CalendarRange,
        permissions: ["attendance.update"],
        // Assign from submitted free-time windows — not fixed weekly templates.
      },
      {
        get name(): string {
          return i18n.t("navigation:items.attWeeklySchedules")
        },
        path: ROUTES.ATTENDANCE.WEEKLY_SCHEDULES,
        icon: CalendarClock,
        permissions: ["attendance.update"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.attWeeklyScheduleConfig")
        },
        path: ROUTES.ATTENDANCE.WEEKLY_SCHEDULE_CONFIG,
        icon: Settings2,
        permissions: ["attendance.update"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.attShifts")
        },
        path: ROUTES.ATTENDANCE.SHIFTS,
        icon: CalendarClock,
        permissions: ["attendance.update"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.attLeaveBalances")
        },
        path: ROUTES.ATTENDANCE.LEAVE_BALANCES,
        icon: CalendarDays,
        permissions: ["attendance.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.attLeavePolicy")
        },
        path: ROUTES.ATTENDANCE.LEAVE_POLICY,
        icon: Settings2,
        permissions: ["attendance.update"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.attHolidays")
        },
        path: ROUTES.ATTENDANCE.HOLIDAYS,
        icon: CalendarClock,
      },
    ],
  },
  {
    id: "payroll",
    get name(): string {
      return i18n.t("navigation:subsystems.payroll.name")
    },
    get description(): string {
      return i18n.t("navigation:subsystems.payroll.description")
    },
    icon: CircleDollarSign,
    routePrefix: ROUTES.PAYROLL.BASE,
    // Admin items carry payroll.read individually. The subsystem itself stays visible
    // because every employee must be able to enter its self-service payslip page.
    sidebarItems: [
      {
        get name(): string {
          return i18n.t("navigation:items.payrollList")
        },
        path: ROUTES.PAYROLL.LIST,
        icon: FileText,
        permissions: [PAYROLL_SUBSYSTEM_PERMISSION],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.payrollComponents")
        },
        path: ROUTES.PAYROLL.SALARY_COMPONENTS,
        icon: Settings,
        permissions: [PAYROLL_SUBSYSTEM_PERMISSION],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.payrollVariables")
        },
        path: ROUTES.PAYROLL.SALARY_VARIABLES,
        icon: Settings,
        permissions: [PAYROLL_SUBSYSTEM_PERMISSION],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.payrollTemplates")
        },
        path: ROUTES.PAYROLL.PAYSLIP_TEMPLATES,
        icon: FileText,
        permissions: [PAYROLL_SUBSYSTEM_PERMISSION],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.payrollCycle")
        },
        path: ROUTES.PAYROLL.CYCLE,
        icon: CalendarClock,
        permissions: [PAYROLL_SUBSYSTEM_PERMISSION],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.payrollEmployeeSalary")
        },
        path: ROUTES.PAYROLL.EMPLOYEE_SALARY,
        icon: Users,
        permissions: [PAYROLL_SUBSYSTEM_PERMISSION],
      },
      {
        // No permission gate: filterNavItems removes the admin entries above and leaves
        // this as the only payroll sidebar item for a regular employee.
        get name(): string {
          return PERSONAL_TAB_LABELS[PERSONAL_TAB.PAYSLIPS]
        },
        path: ROUTES.PAYROLL.MY_PAYSLIPS,
        icon: CircleDollarSign,
      },
    ],
  },
  {
    id: "recruitment",
    get name(): string {
      return i18n.t("navigation:subsystems.recruitment.name")
    },
    get description(): string {
      return i18n.t("navigation:subsystems.recruitment.description")
    },
    icon: Briefcase,
    routePrefix: ROUTES.RECRUITMENT.BASE,
    sidebarItems: [
      {
        get name(): string {
          return i18n.t("navigation:items.recruitmentDashboard")
        },
        path: ROUTES.RECRUITMENT.DASHBOARD,
        icon: Briefcase,
        permissions: ["recruitment.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.recruitmentRequisitions")
        },
        path: ROUTES.RECRUITMENT.REQUISITIONS,
        icon: FilePlus2,
        permissions: ["recruitment.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.recruitmentCandidates")
        },
        path: ROUTES.RECRUITMENT.CANDIDATES,
        icon: Users,
        permissions: ["recruitment.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.recruitmentMyInterviews")
        },
        path: ROUTES.RECRUITMENT.MY_INTERVIEWS,
        icon: CalendarClock,
      },
      {
        get name(): string {
          return i18n.t("navigation:items.recruitmentOAuthAccounts")
        },
        path: ROUTES.RECRUITMENT.OAUTH_ACCOUNTS,
        icon: Settings,
        permissions: ["recruitment.posting.manage"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.recruitmentIntake")
        },
        path: ROUTES.RECRUITMENT.APPLICANT_INTAKE,
        icon: Upload,
        permissions: ["recruitment.intake.manage"],
      },
    ],
  },
  {
    id: "project",
    get name(): string {
      return i18n.t("navigation:subsystems.project.name")
    },
    get description(): string {
      return i18n.t("navigation:subsystems.project.description")
    },
    icon: Briefcase,
    routePrefix: ROUTES.PROJECT.BASE,
    sidebarItems: [
      {
        get name(): string {
          return PERSONAL_TAB_LABELS[PERSONAL_TAB.PROJECTS]
        },
        path: ROUTES.PROJECT.MY_PROJECTS,
        icon: Briefcase,
      },
      {
        get name(): string {
          return i18n.t("navigation:items.projectList")
        },
        path: ROUTES.PROJECT.LIST,
        icon: Briefcase,
        permissions: ["project.read"],
      },
      // Admin/PM-only board for weekly Capacity Copilot shortage/surplus overview.
      {
        get name(): string {
          return i18n.t("navigation:items.projectCapacityBoard")
        },
        path: ROUTES.PROJECT.CAPACITY_BOARD,
        icon: BrainCircuit,
        permissions: ["project.update"],
      },
    ],
  },
  {
    id: "settings",
    get name(): string {
      return i18n.t("navigation:subsystems.settings.name")
    },
    get description(): string {
      return i18n.t("navigation:subsystems.settings.description")
    },
    icon: Settings,
    routePrefix: ROUTES.SETTINGS.BASE,
    sidebarItems: [
      {
        get name(): string {
          return i18n.t("navigation:items.settingsRoles")
        },
        path: ROUTES.SETTINGS.ROLES,
        icon: ShieldCheck,
        permissions: ["role.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.settingsRolePermissions")
        },
        path: ROUTES.SETTINGS.ROLE_PERMISSIONS,
        icon: ShieldCheck,
        permissions: ["role.read"],
      },
      {
        get name(): string {
          return i18n.t("navigation:items.settingsPermissions")
        },
        path: ROUTES.SETTINGS.PERMISSIONS,
        icon: ShieldCheck,
        permissions: ["role.read"],
      },
    ],
  },
  /** Available to authenticated employees; conversation access is enforced by the API. */
  {
    id: "chat",
    get name(): string {
      return i18n.t("navigation:subsystems.chat.name")
    },
    get description(): string {
      return i18n.t("navigation:subsystems.chat.description")
    },
    icon: MessageSquare,
    routePrefix: ROUTES.CHAT.BASE,
    sidebarItems: [
      {
        get name(): string {
          return i18n.t("navigation:items.chatInbox")
        },
        path: ROUTES.CHAT.BASE,
        icon: MessageSquare,
      },
    ],
  },
]

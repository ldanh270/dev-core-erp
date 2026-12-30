import { prisma } from "@/libs/database.ts"
import { ISeedContext, createEmptyContext } from "@/scripts/seeders/seed-context.ts"
import { ISeeder } from "@/scripts/seeders/seeder.interface.ts"
import { registry } from "@/scripts/seeders/seeder.registry.ts"

import { Prisma } from "@prisma/client"

/** Database seeder responsible for populating rbac reference and demo records. */
export class RBACSeeder implements ISeeder {
  readonly name = "RBAC"
  readonly order = 2 // Runs right after EmployeesSeeder (order = 1) to map employees to dynamic roles

  async run(context: ISeedContext): Promise<Partial<ISeedContext>> {
    console.info("  Seeding AppRoles and Permissions...")

    // Define permissions list
    const permissionsData = [
      // Employee
      {
        name: "Read Employee",
        code: "employee.read",
        module: "employee",
        description: "View employee directory profiles",
      },
      {
        name: "Create Employee",
        code: "employee.create",
        module: "employee",
        description: "Create new employee profile",
      },
      {
        name: "Update Employee",
        code: "employee.update",
        module: "employee",
        description: "Edit existing employee profile",
      },
      {
        name: "Delete Employee",
        code: "employee.delete",
        module: "employee",
        description: "Soft delete employee profile",
      },
      {
        name: "Read Employee Contracts",
        code: "employee.contract.read",
        module: "employee",
        description: "View employment contracts and expiring contract alerts",
      },
      {
        name: "Read All Employee Profiles",
        code: "employee.profile.read.all",
        module: "employee",
        description: "View full employee profile details across the company",
      },
      {
        name: "Update All Employee Profiles",
        code: "employee.profile.update.all",
        module: "employee",
        description: "Modify employee profile and personal account linkages",
      },

      // Attendance
      {
        name: "Read Own Attendance",
        code: "attendance.read",
        module: "attendance",
        description: "View personal attendance logs",
      },
      {
        name: "Read Subordinate Attendance",
        code: "attendance.read.subordinates",
        module: "attendance",
        description: "View attendance logs of direct reports and led project members",
      },
      {
        name: "Read All Attendance",
        code: "attendance.read.all",
        module: "attendance",
        description: "View company-wide attendance logs and workforce attendance matrix",
      },
      {
        name: "Create Attendance",
        code: "attendance.create",
        module: "attendance",
        description: "Log check-in/out",
      },
      {
        name: "Update Attendance",
        code: "attendance.update",
        module: "attendance",
        description: "Modify attendance logs and schedules",
      },
      {
        name: "Delete Attendance",
        code: "attendance.delete",
        module: "attendance",
        description: "Delete attendance logs",
      },
      {
        name: "Export Attendance",
        code: "attendance.export",
        module: "attendance",
        description: "Export attendance report",
      },
      {
        name: "Read Weekly Schedule",
        code: "attendance.weekly_schedule.read",
        module: "attendance",
        description: "View workforce planning templates",
      },

      // Leave Balance & Policy
      {
        name: "Read Own Leave Balance",
        code: "leave.balance.read",
        module: "leave",
        description: "View personal annual leave balance and adjustment ledger",
      },
      {
        name: "Read Subordinate Leave Balances",
        code: "leave.balance.read.subordinates",
        module: "leave",
        description: "View annual leave balances of direct reports and led project members",
      },
      {
        name: "Read All Leave Balances",
        code: "leave.balance.read.all",
        module: "leave",
        description: "View company-wide annual leave balances and adjustment ledgers",
      },
      {
        name: "Adjust Leave Balances",
        code: "leave.balance.adjust",
        module: "leave",
        description: "Create manual leave balance adjustments and payroll encashments",
      },
      {
        name: "Update Leave Policy",
        code: "leave.policy.update",
        module: "leave",
        description: "Configure company-wide leave policy settings and quota formulas",
      },
      {
        name: "Approve Leave Revocations",
        code: "leave.revoke.approve",
        module: "leave",
        description: "Approve or reject revocation requests for approved leave applications",
      },

      // Applications
      {
        name: "Read Own Application",
        code: "application.read",
        module: "application",
        description: "Read own submitted applications",
      },
      {
        name: "Read Subordinate Applications",
        code: "application.read.subordinates",
        module: "application",
        description: "Read applications submitted by direct reports and led project members",
      },
      {
        name: "Read All Applications",
        code: "application.read.all",
        module: "application",
        description: "Read all employee applications across the company",
      },
      {
        name: "Approve Assigned Application",
        code: "application.approve",
        module: "application",
        description: "Approve or reject assigned applications",
      },
      {
        name: "Approve Subordinate Applications",
        code: "application.approve.subordinates",
        module: "application",
        description: "Approve or reject applications from direct reports and led project members",
      },
      {
        name: "Approve All Applications",
        code: "application.approve.all",
        module: "application",
        description: "Approve or reject applications across the entire company",
      },

      // Security
      {
        name: "Read Security",
        code: "security.read",
        module: "security",
        description: "Read security logs and dashboard",
      },
      {
        name: "Update Security",
        code: "security.update",
        module: "security",
        description: "Unlock locked user accounts",
      },

      // Payroll
      {
        name: "Read Payroll",
        code: "payroll.read",
        module: "payroll",
        description: "View salary/payroll details",
      },
      {
        name: "Read All Payrolls",
        code: "payroll.read.all",
        module: "payroll",
        description: "View company-wide payroll runs and employee payslips",
      },
      {
        name: "Read Payroll Configuration",
        code: "payroll.config.read",
        module: "payroll",
        description: "View salary components, variables, and payslip templates",
      },
      {
        name: "Create Payroll",
        code: "payroll.create",
        module: "payroll",
        description: "Draft payrolls",
      },
      {
        name: "Update Payroll",
        code: "payroll.update",
        module: "payroll",
        description: "Edit payroll details",
      },
      {
        name: "Delete Payroll",
        code: "payroll.delete",
        module: "payroll",
        description: "Delete draft payrolls",
      },
      {
        name: "Approve Payroll",
        code: "payroll.approve",
        module: "payroll",
        description: "Approve/Reject payroll calculations",
      },
      {
        name: "Read Salary Config",
        code: "payroll.salary_config.read",
        module: "payroll",
        description: "View employee salary settings and history",
      },

      // Project
      {
        name: "Read Project",
        code: "project.read",
        module: "project",
        description: "View assigned project details",
      },
      {
        name: "Read All Projects",
        code: "project.read.all",
        module: "project",
        description: "View all projects regardless of membership",
      },
      {
        name: "Create Project",
        code: "project.create",
        module: "project",
        description: "Create new project",
      },
      {
        name: "Update Project",
        code: "project.update",
        module: "project",
        description: "Modify project details",
      },
      {
        name: "Delete Project",
        code: "project.delete",
        module: "project",
        description: "Delete project",
      },
      {
        name: "Manage Project Members",
        code: "project.member.manage",
        module: "project",
        description: "Add or remove project members overriding position restrictions",
      },
      {
        name: "Manage Project Task Statuses",
        code: "project.status.manage",
        module: "project",
        description: "Create, reorder, and delete custom project Kanban statuses",
      },
      {
        name: "Forecast Project Capacity",
        code: "project.capacity.forecast",
        module: "project",
        description: "Access workforce capacity forecasting and copilot tools",
      },
      {
        name: "Approve All Spent Time",
        code: "project.spent_time.approve.all",
        module: "project",
        description: "Approve or reject spent-time logs across all projects",
      },
      {
        name: "Manage All Project Tasks",
        code: "project.task.manage.all",
        module: "project",
        description: "Create, update, and assign tasks across all projects",
      },
      {
        name: "Approve Project Tasks",
        code: "project.task.approve",
        module: "project",
        description: "Review and approve project tasks across workspaces",
      },

      // Task
      { name: "Read Task", code: "task.read", module: "task", description: "View task list" },
      {
        name: "Create Task",
        code: "task.create",
        module: "task",
        description: "Create project tasks",
      },
      {
        name: "Update Task",
        code: "task.update",
        module: "task",
        description: "Modify project tasks or track progress",
      },
      {
        name: "Delete Task",
        code: "task.delete",
        module: "task",
        description: "Delete project tasks",
      },

      // RBAC
      {
        name: "Read RBAC",
        code: "role.read",
        module: "role",
        description: "View roles and permissions",
      },
      {
        name: "Create RBAC",
        code: "role.create",
        module: "role",
        description: "Create custom roles",
      },
      {
        name: "Update RBAC",
        code: "role.update",
        module: "role",
        description: "Modify role-permission links",
      },
      {
        name: "Delete RBAC",
        code: "role.delete",
        module: "role",
        description: "Delete custom roles",
      },
      {
        name: "Read Audit Logs",
        code: "audit.read",
        module: "audit",
        description: "View authorization audit logs",
      },
      {
        name: "Read Permissions",
        code: "permission.read",
        module: "role",
        description: "View permission matrix",
      },
      {
        name: "Create Permission",
        code: "permission.create",
        module: "role",
        description: "Create new permission in system",
      },
      {
        name: "Update Permission",
        code: "permission.update",
        module: "role",
        description: "Modify permission definitions",
      },
      {
        name: "Delete Permission",
        code: "permission.delete",
        module: "role",
        description: "Delete custom permissions",
      },
      {
        name: "Read Role Permissions",
        code: "role.permission.read",
        module: "role",
        description: "View role permissions mapping",
      },
      {
        name: "Update Role Permissions",
        code: "role.permission.update",
        module: "role",
        description: "Assign permissions to roles",
      },
      {
        name: "Read Employee Roles",
        code: "employee.role.read",
        module: "role",
        description: "View employee roles mapping",
      },
      {
        name: "Update Employee Roles",
        code: "employee.role.update",
        module: "role",
        description: "Assign roles to employees",
      },
      // Recruitment
      {
        name: "Read Recruitment",
        code: "recruitment.read",
        module: "recruitment",
        description: "View recruitment requisitions and candidate pipeline",
      },
      {
        name: "Create Recruitment",
        code: "recruitment.create",
        module: "recruitment",
        description: "Create recruitment requisitions and records",
      },
      {
        name: "Update Recruitment",
        code: "recruitment.update",
        module: "recruitment",
        description: "Update recruitment requisitions and pipeline records",
      },
      {
        name: "Delete Recruitment",
        code: "recruitment.delete",
        module: "recruitment",
        description: "Delete recruitment records",
      },
      {
        name: "Approve Recruitment",
        code: "recruitment.approve",
        module: "recruitment",
        description: "Approve recruitment actions other than requisitions",
      },
      {
        name: "Approve Recruitment Requisition",
        code: "recruitment.requisition.approve",
        module: "recruitment",
        description: "Approve or reject assigned job requisitions",
      },
      {
        name: "Read Recruitment Job Descriptions",
        code: "recruitment.jd.read",
        module: "recruitment",
        description: "View recruitment job descriptions and their postings",
      },
      {
        name: "Create Recruitment Job Descriptions",
        code: "recruitment.jd.create",
        module: "recruitment",
        description: "Create job descriptions from approved requisitions",
      },
      {
        name: "Update Recruitment Job Descriptions",
        code: "recruitment.jd.update",
        module: "recruitment",
        description: "Update recruitment job description content",
      },
      {
        name: "Manage Recruitment Postings",
        code: "recruitment.posting.manage",
        module: "recruitment",
        description: "Create, publish and synchronize channel postings",
      },
      {
        name: "Manage Recruitment Intake",
        code: "recruitment.intake.manage",
        module: "recruitment",
        description: "Import and synchronize candidate applications",
      },
      {
        name: "Start Background Checks",
        code: "recruitment.bgc.start",
        module: "recruitment",
        description: "Initiate candidate background verification workflows",
      },
      {
        name: "Complete Background Checks",
        code: "recruitment.bgc.complete",
        module: "recruitment",
        description: "Record final outcomes for candidate background checks",
      },
    ]

    // Create permissions
    const createdPermissions = new Map<string, string>()
    for (const p of permissionsData) {
      const existingPermission = await prisma.permission.findFirst({
        where: { code: p.code, deletedAt: null },
        select: { id: true },
      })
      const dbPermission = existingPermission
        ? await prisma.permission.update({
            where: { id: existingPermission.id },
            data: { name: p.name, module: p.module, description: p.description, isSystem: true },
          })
        : await prisma.permission.create({
            data: { ...p, isSystem: true },
          })
      createdPermissions.set(p.code, dbPermission.id)
    }
    console.info(`    [✓] Upserted ${permissionsData.length} permissions.`)

    // Define AppRoles mapping (no superuser flags; permissions are the single source of truth)
    const rolesData = [
      {
        name: "admin",
        description: "Full system administration access",
        isSystem: true,
        isDefault: false,
      },
      {
        name: "hr_manager",
        description: "Human Resource and Payroll management access",
        isSystem: true,
        isDefault: false,
      },
      {
        name: "general_manager",
        description: "Executive reporting and approval access",
        isSystem: true,
        isDefault: false,
      },
      {
        name: "team_leader",
        description: "Project management and team coordination access",
        isSystem: true,
        isDefault: false,
      },
      {
        name: "employee",
        description: "Regular employee portal access",
        isSystem: true,
        isDefault: true,
      },
    ]

    // Create AppRoles
    const createdRoles = new Map<string, string>()
    for (const r of rolesData) {
      const existingRole = await prisma.appRole.findFirst({
        where: { name: r.name, deletedAt: null },
        select: { id: true },
      })
      const dbRole = existingRole
        ? await prisma.appRole.update({
            where: { id: existingRole.id },
            data: {
              description: r.description,
              isSystem: r.isSystem,
              isDefault: r.isDefault,
            },
          })
        : await prisma.appRole.create({ data: r })
      createdRoles.set(r.name, dbRole.id)
    }
    console.info(`    [✓] Upserted ${rolesData.length} core AppRoles.`)

    // Define role-permission linkages
    const rolePermissionsLink: Record<string, string[]> = {
      admin: permissionsData.map((p) => p.code), // Admin gets everything explicitly
      hr_manager: [
        "employee.read",
        "employee.create",
        "employee.update",
        "employee.delete",
        "employee.contract.read",
        "employee.profile.read.all",
        "employee.profile.update.all",
        "employee.role.read",
        "employee.role.update",
        "attendance.read",
        "attendance.read.subordinates",
        "attendance.read.all",
        "attendance.create",
        "attendance.update",
        "attendance.delete",
        "attendance.export",
        "attendance.weekly_schedule.read",
        "leave.balance.read",
        "leave.balance.read.subordinates",
        "leave.balance.read.all",
        "leave.balance.adjust",
        "leave.policy.update",
        "leave.revoke.approve",
        "application.read",
        "application.read.subordinates",
        "application.read.all",
        "application.approve",
        "application.approve.subordinates",
        "application.approve.all",
        "payroll.read",
        "payroll.read.all",
        "payroll.config.read",
        "payroll.create",
        "payroll.update",
        "payroll.delete",
        "payroll.salary_config.read",
        "role.read",
        "audit.read",
        // Recruitment
        "recruitment.read",
        "recruitment.create",
        "recruitment.update",
        "recruitment.delete",
        "recruitment.approve",
        "recruitment.requisition.approve",
        "recruitment.jd.read",
        "recruitment.jd.create",
        "recruitment.jd.update",
        "recruitment.posting.manage",
        "recruitment.intake.manage",
        "recruitment.bgc.start",
        "recruitment.bgc.complete",
      ],
      general_manager: [
        "employee.read",
        "employee.contract.read",
        "employee.profile.read.all",
        "attendance.read",
        "attendance.read.all",
        "leave.balance.read",
        "leave.balance.read.all",
        "leave.revoke.approve",
        "application.read",
        "application.read.all",
        "application.approve",
        "application.approve.all",
        "payroll.read",
        "payroll.read.all",
        "payroll.approve",
        "project.read",
        "project.read.all",
        "project.capacity.forecast",
        "task.read",
        "role.read",
      ],
      team_leader: [
        "employee.read",
        "attendance.read",
        "attendance.read.subordinates",
        "leave.balance.read",
        "leave.balance.read.subordinates",
        "application.read",
        "application.read.subordinates",
        "application.approve",
        "application.approve.subordinates",
        "project.read",
        "project.update",
        "project.status.manage",
        "task.read",
        "task.create",
        "task.update",
      ],
      employee: [
        "employee.read",
        "attendance.read",
        "leave.balance.read",
        "application.read",
        "project.read",
        "task.read",
        "task.update",
      ],
    }

    // Create RolePermissions using createMany for maximum speed
    const rolePermissionsData: Prisma.RolePermissionCreateManyInput[] = []
    for (const [roleName, permissionCodes] of Object.entries(rolePermissionsLink)) {
      const roleId = createdRoles.get(roleName)
      if (!roleId) continue

      for (const code of permissionCodes) {
        const permissionId = createdPermissions.get(code)
        if (!permissionId) continue

        rolePermissionsData.push({ roleId, permissionId })
      }
    }

    if (rolePermissionsData.length > 0) {
      await prisma.rolePermission.createMany({
        data: rolePermissionsData,
        skipDuplicates: true,
      })
    }
    console.info(`    [✓] Linked ${rolePermissionsData.length} role-permission mappings.`)

    // Map existing seeded employees to dynamic AppRoles
    if (context.employees && context.employees.length > 0) {
      const employeeRolesData: Prisma.EmployeeRoleCreateManyInput[] = []
      for (const emp of context.employees) {
        let targetRoleName = "employee"
        if (emp.username === "admin") targetRoleName = "admin"
        else if (emp.username === "hr_manager") targetRoleName = "hr_manager"
        else if (emp.username === "general_manager") targetRoleName = "general_manager"
        else if (emp.position === "Team Leader" || emp.username === "team_leader")
          targetRoleName = "team_leader"

        const roleId = createdRoles.get(targetRoleName)
        if (!roleId) continue

        employeeRolesData.push({ employeeId: emp.id, roleId })
      }

      if (employeeRolesData.length > 0) {
        await prisma.employeeRole.createMany({
          data: employeeRolesData,
          skipDuplicates: true,
        })
      }
      console.info(
        `    [✓] Assigned dynamic roles to ${employeeRolesData.length} seeded employees.`,
      )
    }

    return {}
  }
}

registry.register(new RBACSeeder())

// Standalone execution
if (import.meta.main) {
  const seeder = new RBACSeeder()
  await seeder.run(createEmptyContext())
  await prisma.$disconnect()
}

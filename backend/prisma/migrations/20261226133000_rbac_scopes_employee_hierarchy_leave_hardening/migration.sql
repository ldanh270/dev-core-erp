-- Phase 1: Employee sequential employeeCode (Emp0001+) and Direct Manager hierarchy (managerId)
ALTER TABLE "Employee" ADD COLUMN "employeeCode" TEXT;
ALTER TABLE "Employee" ADD COLUMN "managerId" TEXT;

WITH numbered_employees AS (
  SELECT
    "id",
    ROW_NUMBER() OVER (ORDER BY "createdAt" ASC, "id" ASC) AS rn
  FROM "Employee"
  WHERE "employeeCode" IS NULL
)
UPDATE "Employee" e
SET "employeeCode" = 'Emp' || LPAD(n.rn::text, 4, '0')
FROM numbered_employees n
WHERE e."id" = n."id";

CREATE INDEX "Employee_employeeCode_idx" ON "Employee"("employeeCode");
CREATE UNIQUE INDEX "Employee_employeeCode_active_key"
  ON "Employee"("employeeCode")
  WHERE "deletedAt" IS NULL AND "employeeCode" IS NOT NULL;
CREATE INDEX "Employee_managerId_idx" ON "Employee"("managerId");

ALTER TABLE "Employee"
  ADD CONSTRAINT "Employee_managerId_fkey"
  FOREIGN KEY ("managerId") REFERENCES "Employee"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Phase 3: Partial-shift leave windows & Approved-leave revocation workflow
ALTER TYPE "LeaveSession" ADD VALUE IF NOT EXISTS 'CUSTOM';

DO $$ BEGIN
  CREATE TYPE "ApplicationRevokeStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "RealShift" ADD COLUMN "leaveStartMinute" INTEGER;
ALTER TABLE "RealShift" ADD COLUMN "leaveEndMinute" INTEGER;

ALTER TABLE "ApplicationLeaveDetail" ADD COLUMN "startMinute" INTEGER;
ALTER TABLE "ApplicationLeaveDetail" ADD COLUMN "endMinute" INTEGER;

ALTER TABLE "Application" ADD COLUMN "revokeStatus" "ApplicationRevokeStatus";
ALTER TABLE "Application" ADD COLUMN "revokeReason" TEXT;
ALTER TABLE "Application" ADD COLUMN "revokeRequestedById" TEXT;
ALTER TABLE "Application" ADD COLUMN "revokeRequestedAt" TIMESTAMP(3);
ALTER TABLE "Application" ADD COLUMN "revokeReviewedById" TEXT;
ALTER TABLE "Application" ADD COLUMN "revokeReviewedAt" TIMESTAMP(3);
ALTER TABLE "Application" ADD COLUMN "revokeRejectReason" TEXT;

CREATE INDEX "Application_revokeStatus_status_idx" ON "Application"("revokeStatus", "status");

ALTER TABLE "Application"
  ADD CONSTRAINT "Application_revokeRequestedById_fkey"
  FOREIGN KEY ("revokeRequestedById") REFERENCES "Employee"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Application"
  ADD CONSTRAINT "Application_revokeReviewedById_fkey"
  FOREIGN KEY ("revokeReviewedById") REFERENCES "Employee"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Phase 2: Seed new scoped permissions & migrate existing role grants before dropping isAdministrative
WITH new_perms (code, name, module, description) AS (
  VALUES
    ('leave.balance.read', 'Read Own Leave Balance', 'leave', 'View personal annual leave balance and adjustment ledger'),
    ('leave.balance.read.subordinates', 'Read Subordinate Leave Balances', 'leave', 'View annual leave balances of direct reports and led project members'),
    ('leave.balance.read.all', 'Read All Leave Balances', 'leave', 'View company-wide annual leave balances and adjustment ledgers'),
    ('leave.balance.adjust', 'Adjust Leave Balances', 'leave', 'Create manual leave balance adjustments and payroll encashments'),
    ('leave.policy.update', 'Update Leave Policy', 'leave', 'Configure company-wide leave policy settings and quota formulas'),
    ('leave.revoke.approve', 'Approve Leave Revocations', 'leave', 'Approve or reject revocation requests for approved leave applications'),
    ('attendance.read.subordinates', 'Read Subordinate Attendance', 'attendance', 'View attendance logs of direct reports and led project members'),
    ('attendance.read.all', 'Read All Attendance', 'attendance', 'View company-wide attendance logs and workforce attendance matrix'),
    ('application.read.subordinates', 'Read Subordinate Applications', 'application', 'View applications submitted by direct reports and led project members'),
    ('application.read.all', 'Read All Applications', 'application', 'View all employee applications across the company'),
    ('application.approve.subordinates', 'Approve Subordinate Applications', 'application', 'Approve or reject applications from direct reports and led project members'),
    ('application.approve.all', 'Approve All Applications', 'application', 'Approve or reject applications across the entire company'),
    ('project.read.all', 'Read All Projects', 'project', 'View all projects regardless of membership'),
    ('project.task.manage.all', 'Manage All Project Tasks', 'project', 'Create, update, and assign tasks across all projects'),
    ('project.task.approve', 'Approve Project Tasks', 'project', 'Review and approve project tasks across workspaces'),
    ('project.spent_time.approve.all', 'Approve All Spent Time', 'project', 'Approve or reject spent-time logs across all projects'),
    ('project.capacity.forecast', 'Forecast Project Capacity', 'project', 'Access workforce capacity forecasting and copilot tools'),
    ('project.member.manage', 'Manage Project Members', 'project', 'Add or remove project members overriding position restrictions'),
    ('project.status.manage', 'Manage Project Task Statuses', 'project', 'Create, reorder, and delete custom project Kanban statuses'),
    ('employee.contract.read', 'Read Employee Contracts', 'employee', 'View employment contracts and expiring contract alerts'),
    ('employee.profile.read.all', 'Read All Employee Profiles', 'employee', 'View full employee profile details across the company'),
    ('employee.profile.update.all', 'Update All Employee Profiles', 'employee', 'Modify employee profile and personal account linkages'),
    ('payroll.config.read', 'Read Payroll Configuration', 'payroll', 'View salary components, variables, and payslip templates'),
    ('payroll.read.all', 'Read All Payrolls', 'payroll', 'View company-wide payroll runs and employee payslips'),
    ('recruitment.bgc.start', 'Start Background Checks', 'recruitment', 'Initiate candidate background verification workflows'),
    ('recruitment.bgc.complete', 'Complete Background Checks', 'recruitment', 'Record final outcomes for candidate background checks')
)
INSERT INTO "permissions" ("id", "name", "code", "module", "description", "isActive", "isSystem", "createdAt", "updatedAt")
SELECT
  'perm_' || REPLACE(np.code, '.', '_'),
  np.name,
  np.code,
  np.module,
  np.description,
  true,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM new_perms np
WHERE NOT EXISTS (
  SELECT 1 FROM "permissions" p WHERE p."code" = np.code AND p."deletedAt" IS NULL
);

-- Grant mapped scoped permissions based on existing role permissions to prevent sudden privilege loss
WITH grant_rules (source_code, target_code) AS (
  VALUES
    ('attendance.read', 'leave.balance.read'),
    ('attendance.update', 'attendance.read.all'),
    ('attendance.update', 'leave.balance.read.all'),
    ('attendance.update', 'leave.balance.adjust'),
    ('attendance.update', 'leave.policy.update'),
    ('application.read', 'application.read.all'),
    ('application.read', 'leave.balance.read.all'),
    ('application.approve', 'application.approve.all'),
    ('application.approve', 'application.approve.subordinates'),
    ('application.approve', 'leave.revoke.approve'),
    ('project.update', 'project.read.all'),
    ('project.update', 'project.task.manage.all'),
    ('project.update', 'project.spent_time.approve.all'),
    ('project.update', 'project.capacity.forecast'),
    ('project.update', 'project.member.manage'),
    ('project.update', 'project.status.manage'),
    ('employee.update', 'employee.contract.read'),
    ('employee.update', 'employee.profile.read.all'),
    ('employee.update', 'employee.profile.update.all'),
    ('payroll.read', 'payroll.config.read'),
    ('payroll.read', 'payroll.read.all')
)
INSERT INTO "role_permissions" ("roleId", "permissionId", "assignedAt")
SELECT DISTINCT
  rp."roleId",
  target_p."id",
  CURRENT_TIMESTAMP
FROM "role_permissions" rp
JOIN "permissions" source_p ON source_p."id" = rp."permissionId" AND source_p."deletedAt" IS NULL
JOIN grant_rules gr ON gr.source_code = source_p."code"
JOIN "permissions" target_p ON target_p."code" = gr.target_code AND target_p."deletedAt" IS NULL
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- Default subordinate/executive grants for core seeded roles (team_leader & general_manager)
WITH role_defaults (role_name, perm_code) AS (
  VALUES
    ('team_leader', 'attendance.read.subordinates'),
    ('team_leader', 'leave.balance.read.subordinates'),
    ('team_leader', 'application.read.subordinates'),
    ('team_leader', 'application.approve.subordinates'),
    ('general_manager', 'attendance.read.all'),
    ('general_manager', 'leave.balance.read.all'),
    ('general_manager', 'application.read.all'),
    ('general_manager', 'application.approve.all'),
    ('general_manager', 'leave.revoke.approve'),
    ('general_manager', 'project.read.all'),
    ('general_manager', 'payroll.read.all'),
    ('general_manager', 'employee.contract.read'),
    ('general_manager', 'employee.profile.read.all')
)
INSERT INTO "role_permissions" ("roleId", "permissionId", "assignedAt")
SELECT
  r."id",
  p."id",
  CURRENT_TIMESTAMP
FROM role_defaults rd
JOIN "roles" r ON LOWER(r."name") = rd.role_name AND r."deletedAt" IS NULL
JOIN "permissions" p ON p."code" = rd.perm_code AND p."deletedAt" IS NULL
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- Ensure role 'admin' (and any custom role previously marked isAdministrative except hr_manager/general_manager) holds all active permissions
INSERT INTO "role_permissions" ("roleId", "permissionId", "assignedAt")
SELECT
  r."id",
  p."id",
  CURRENT_TIMESTAMP
FROM "roles" r
CROSS JOIN "permissions" p
WHERE r."deletedAt" IS NULL
  AND p."deletedAt" IS NULL
  AND p."isActive" = true
  AND (
    LOWER(r."name") = 'admin'
    OR (r."isAdministrative" = true AND LOWER(r."name") NOT IN ('hr_manager', 'general_manager'))
  )
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- Drop isAdministrative flag & replace index
DROP INDEX IF EXISTS "roles_isAdministrative_isActive_deletedAt_idx";
ALTER TABLE "roles" DROP COLUMN "isAdministrative";
CREATE INDEX "roles_isActive_deletedAt_idx" ON "roles"("isActive", "deletedAt");

-- Invalidate all cached authorization snapshots
UPDATE "Employee" SET "authorizationVersion" = "authorizationVersion" + 1 WHERE "deletedAt" IS NULL;

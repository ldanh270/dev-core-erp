-- Clear legacy payroll rows prior to restructuring Payroll/Items/Payslips and unifying SalaryVariable -> SalaryComponent
TRUNCATE TABLE "PayslipDetail", "Payslip", "Payroll", "EmployeeSalaryConfig", "PayslipTemplateComponent", "PayslipTemplate", "SalaryComponent" CASCADE;

-- CreateEnum
CREATE TYPE "ComponentSource" AS ENUM ('SYSTEM', 'CONSTANT', 'FORMULA');

-- CreateEnum
CREATE TYPE "PayrollScopeType" AS ENUM ('ALL', 'POSITION', 'EMPLOYEE_TYPE', 'WORK_SCHEDULE_TYPE', 'EMPLOYEES');

-- CreateEnum
CREATE TYPE "PayrollItemSource" AS ENUM ('COMPONENT', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "PayrollAuditAction" AS ENUM ('GENERATED', 'RECALCULATED', 'COLUMN_FORMULA_UPDATED', 'CELL_FORMULA_UPDATED', 'ADJUSTMENT_SYNCED', 'ADJUSTMENT_REMOVED', 'ADVANCE_SYNCED', 'STATUS_CHANGED');

-- CreateEnum
CREATE TYPE "SalaryAdvanceSource" AS ENUM ('PERSONAL_REQUEST', 'COMPANY_BATCH');

-- CreateEnum
CREATE TYPE "SalaryAdvanceStatus" AS ENUM ('PENDING', 'APPROVED', 'DISBURSED', 'PARTIALLY_DEDUCTED', 'FULLY_DEDUCTED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AdvanceDeductionStatus" AS ENUM ('RESERVED', 'CONFIRMED', 'RELEASED');

-- AlterEnum
ALTER TYPE "ComponentType" ADD VALUE 'INFO';

-- DropForeignKey
ALTER TABLE "SalaryVariable" DROP CONSTRAINT "SalaryVariable_createdById_fkey";

-- DropIndex
DROP INDEX "PayslipTemplate_isActive_idx";

-- DropIndex
DROP INDEX "SalaryComponent_type_isActive_idx";

-- AlterTable
ALTER TABLE "LeavePolicySettings" ALTER COLUMN "quotaFormula" SET DEFAULT 'IF(hireDay <= 15, annualBase * (12 - hireMonth + 1) / 12, annualBase * (12 - hireMonth) / 12) + INT(seniorityYears / 5)';

-- AlterTable
ALTER TABLE "Payroll" ADD COLUMN     "createdById" TEXT,
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "employeeCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "paidAt" TIMESTAMP(3),
ADD COLUMN     "scopeType" "PayrollScopeType" NOT NULL DEFAULT 'ALL',
ADD COLUMN     "totalAdditions" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalAdvanceDeducted" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalDeductions" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalNet" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalTakeHome" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "Payslip" ADD COLUMN     "partTimeBreakdown" JSONB,
ADD COLUMN     "systemContextSnapshot" JSONB,
ADD COLUMN     "takeHomePay" DECIMAL(15,2) NOT NULL,
ADD COLUMN     "totalAdvanceDeducted" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalTaxableIncome" DECIMAL(15,2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "PayslipDetail" ADD COLUMN     "adjustmentId" TEXT,
ADD COLUMN     "code" TEXT NOT NULL,
ADD COLUMN     "formulaUsed" TEXT NOT NULL,
ADD COLUMN     "isTaxable" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "overrideFormula" TEXT,
ADD COLUMN     "payrollItemId" TEXT NOT NULL,
ALTER COLUMN "componentId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "PayslipTemplate" ADD COLUMN     "defaultForSchedule" "WorkScheduleType",
ADD COLUMN     "defaultForType" "EmployeeType",
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "isDefault" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "PayslipTemplateComponent" ADD COLUMN     "displayName" TEXT,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "SalaryComponent" ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "isSystem" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isTaxable" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "source" "ComponentSource" NOT NULL DEFAULT 'FORMULA',
ALTER COLUMN "formula" SET DEFAULT '0';

-- DropTable
DROP TABLE "SalaryVariable";

-- CreateTable
CREATE TABLE "PayrollApplyTarget" (
    "id" TEXT NOT NULL,
    "payrollId" TEXT NOT NULL,
    "positionId" TEXT,
    "employeeType" "EmployeeType",
    "workScheduleType" "WorkScheduleType",
    "employeeId" TEXT,

    CONSTRAINT "PayrollApplyTarget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollItem" (
    "id" TEXT NOT NULL,
    "payrollId" TEXT NOT NULL,
    "source" "PayrollItemSource" NOT NULL DEFAULT 'COMPONENT',
    "componentId" TEXT,
    "adjustmentId" TEXT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "ComponentType" NOT NULL,
    "valueType" "ComponentValueType" NOT NULL DEFAULT 'CURRENCY',
    "isTaxable" BOOLEAN NOT NULL DEFAULT true,
    "formulaSnapshot" TEXT NOT NULL,
    "overrideFormula" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PayrollItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollAuditLog" (
    "id" TEXT NOT NULL,
    "payrollId" TEXT NOT NULL,
    "payslipId" TEXT,
    "action" "PayrollAuditAction" NOT NULL,
    "targetCode" TEXT,
    "oldFormula" TEXT,
    "newFormula" TEXT,
    "oldValue" DECIMAL(15,2),
    "newValue" DECIMAL(15,2),
    "reason" TEXT NOT NULL,
    "metadata" JSONB,
    "actedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollAdjustment" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "periodMonth" INTEGER NOT NULL,
    "periodYear" INTEGER NOT NULL,
    "type" "ComponentType" NOT NULL,
    "isTaxable" BOOLEAN NOT NULL DEFAULT true,
    "formula" TEXT NOT NULL,
    "scopeType" "PayrollScopeType" NOT NULL DEFAULT 'ALL',
    "reason" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT NOT NULL,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "PayrollAdjustment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollAdjustmentTarget" (
    "id" TEXT NOT NULL,
    "adjustmentId" TEXT NOT NULL,
    "positionId" TEXT,
    "employeeType" "EmployeeType",
    "workScheduleType" "WorkScheduleType",
    "employeeId" TEXT,

    CONSTRAINT "PayrollAdjustmentTarget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalaryAdvanceBatch" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deductStartMonth" INTEGER NOT NULL,
    "deductStartYear" INTEGER NOT NULL,
    "scopeType" "PayrollScopeType" NOT NULL DEFAULT 'ALL',
    "formula" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "SalaryAdvanceBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalaryAdvanceBatchTarget" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "positionId" TEXT,
    "employeeType" "EmployeeType",
    "workScheduleType" "WorkScheduleType",
    "employeeId" TEXT,

    CONSTRAINT "SalaryAdvanceBatchTarget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalaryAdvance" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "source" "SalaryAdvanceSource" NOT NULL,
    "batchId" TEXT,
    "amount" DECIMAL(15,2) NOT NULL,
    "remainingAmount" DECIMAL(15,2) NOT NULL,
    "deductStartMonth" INTEGER NOT NULL,
    "deductStartYear" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "SalaryAdvanceStatus" NOT NULL DEFAULT 'PENDING',
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "rejectReason" TEXT,
    "disbursedById" TEXT,
    "disbursedAt" TIMESTAMP(3),
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "SalaryAdvance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalaryAdvanceDeduction" (
    "id" TEXT NOT NULL,
    "advanceId" TEXT NOT NULL,
    "payslipId" TEXT NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "status" "AdvanceDeductionStatus" NOT NULL DEFAULT 'RESERVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SalaryAdvanceDeduction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PayrollApplyTarget_payrollId_idx" ON "PayrollApplyTarget"("payrollId");

-- CreateIndex
CREATE INDEX "PayrollApplyTarget_positionId_idx" ON "PayrollApplyTarget"("positionId");

-- CreateIndex
CREATE INDEX "PayrollApplyTarget_employeeId_idx" ON "PayrollApplyTarget"("employeeId");

-- CreateIndex
CREATE INDEX "PayrollItem_payrollId_sortOrder_idx" ON "PayrollItem"("payrollId", "sortOrder");

-- CreateIndex
CREATE INDEX "PayrollItem_componentId_idx" ON "PayrollItem"("componentId");

-- CreateIndex
CREATE INDEX "PayrollItem_adjustmentId_idx" ON "PayrollItem"("adjustmentId");

-- CreateIndex
CREATE UNIQUE INDEX "PayrollItem_payrollId_code_key" ON "PayrollItem"("payrollId", "code");

-- CreateIndex
CREATE INDEX "PayrollAuditLog_payrollId_createdAt_idx" ON "PayrollAuditLog"("payrollId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "PayrollAuditLog_payslipId_idx" ON "PayrollAuditLog"("payslipId");

-- CreateIndex
CREATE INDEX "PayrollAuditLog_actedById_idx" ON "PayrollAuditLog"("actedById");

-- CreateIndex
CREATE UNIQUE INDEX "PayrollAdjustment_code_key" ON "PayrollAdjustment"("code");

-- CreateIndex
CREATE INDEX "PayrollAdjustment_periodYear_periodMonth_isActive_deletedAt_idx" ON "PayrollAdjustment"("periodYear", "periodMonth", "isActive", "deletedAt");

-- CreateIndex
CREATE INDEX "PayrollAdjustment_createdById_idx" ON "PayrollAdjustment"("createdById");

-- CreateIndex
CREATE INDEX "PayrollAdjustmentTarget_adjustmentId_idx" ON "PayrollAdjustmentTarget"("adjustmentId");

-- CreateIndex
CREATE INDEX "PayrollAdjustmentTarget_positionId_idx" ON "PayrollAdjustmentTarget"("positionId");

-- CreateIndex
CREATE INDEX "PayrollAdjustmentTarget_employeeId_idx" ON "PayrollAdjustmentTarget"("employeeId");

-- CreateIndex
CREATE INDEX "SalaryAdvanceBatch_deductStartYear_deductStartMonth_idx" ON "SalaryAdvanceBatch"("deductStartYear", "deductStartMonth");

-- CreateIndex
CREATE INDEX "SalaryAdvanceBatch_createdById_idx" ON "SalaryAdvanceBatch"("createdById");

-- CreateIndex
CREATE INDEX "SalaryAdvanceBatch_deletedAt_idx" ON "SalaryAdvanceBatch"("deletedAt");

-- CreateIndex
CREATE INDEX "SalaryAdvanceBatchTarget_batchId_idx" ON "SalaryAdvanceBatchTarget"("batchId");

-- CreateIndex
CREATE INDEX "SalaryAdvanceBatchTarget_positionId_idx" ON "SalaryAdvanceBatchTarget"("positionId");

-- CreateIndex
CREATE INDEX "SalaryAdvanceBatchTarget_employeeId_idx" ON "SalaryAdvanceBatchTarget"("employeeId");

-- CreateIndex
CREATE INDEX "SalaryAdvance_employeeId_status_idx" ON "SalaryAdvance"("employeeId", "status");

-- CreateIndex
CREATE INDEX "SalaryAdvance_status_deductStartYear_deductStartMonth_idx" ON "SalaryAdvance"("status", "deductStartYear", "deductStartMonth");

-- CreateIndex
CREATE INDEX "SalaryAdvance_batchId_idx" ON "SalaryAdvance"("batchId");

-- CreateIndex
CREATE INDEX "SalaryAdvance_approvedById_idx" ON "SalaryAdvance"("approvedById");

-- CreateIndex
CREATE INDEX "SalaryAdvance_disbursedById_idx" ON "SalaryAdvance"("disbursedById");

-- CreateIndex
CREATE INDEX "SalaryAdvance_createdById_idx" ON "SalaryAdvance"("createdById");

-- CreateIndex
CREATE INDEX "SalaryAdvance_deletedAt_idx" ON "SalaryAdvance"("deletedAt");

-- CreateIndex
CREATE INDEX "SalaryAdvanceDeduction_payslipId_idx" ON "SalaryAdvanceDeduction"("payslipId");

-- CreateIndex
CREATE INDEX "SalaryAdvanceDeduction_advanceId_status_idx" ON "SalaryAdvanceDeduction"("advanceId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "SalaryAdvanceDeduction_advanceId_payslipId_key" ON "SalaryAdvanceDeduction"("advanceId", "payslipId");

-- CreateIndex
CREATE INDEX "Payroll_periodYear_periodMonth_status_idx" ON "Payroll"("periodYear", "periodMonth", "status");

-- CreateIndex
CREATE INDEX "Payroll_createdById_idx" ON "Payroll"("createdById");

-- CreateIndex
CREATE INDEX "Payroll_deletedAt_idx" ON "Payroll"("deletedAt");

-- CreateIndex
CREATE INDEX "PayslipDetail_payrollItemId_idx" ON "PayslipDetail"("payrollItemId");

-- CreateIndex
CREATE INDEX "PayslipDetail_adjustmentId_idx" ON "PayslipDetail"("adjustmentId");

-- CreateIndex
CREATE UNIQUE INDEX "PayslipDetail_payslipId_payrollItemId_key" ON "PayslipDetail"("payslipId", "payrollItemId");

-- CreateIndex
CREATE INDEX "PayslipTemplate_isActive_isDefault_idx" ON "PayslipTemplate"("isActive", "isDefault");

-- CreateIndex
CREATE INDEX "PayslipTemplate_deletedAt_idx" ON "PayslipTemplate"("deletedAt");

-- CreateIndex
CREATE INDEX "PayslipTemplateComponent_templateId_sortOrder_idx" ON "PayslipTemplateComponent"("templateId", "sortOrder");

-- CreateIndex
CREATE INDEX "SalaryComponent_type_source_isActive_idx" ON "SalaryComponent"("type", "source", "isActive");

-- CreateIndex
CREATE INDEX "SalaryComponent_deletedAt_idx" ON "SalaryComponent"("deletedAt");

-- AddForeignKey
ALTER TABLE "Payroll" ADD CONSTRAINT "Payroll_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollApplyTarget" ADD CONSTRAINT "PayrollApplyTarget_payrollId_fkey" FOREIGN KEY ("payrollId") REFERENCES "Payroll"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollApplyTarget" ADD CONSTRAINT "PayrollApplyTarget_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollApplyTarget" ADD CONSTRAINT "PayrollApplyTarget_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollItem" ADD CONSTRAINT "PayrollItem_payrollId_fkey" FOREIGN KEY ("payrollId") REFERENCES "Payroll"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollItem" ADD CONSTRAINT "PayrollItem_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "SalaryComponent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollItem" ADD CONSTRAINT "PayrollItem_adjustmentId_fkey" FOREIGN KEY ("adjustmentId") REFERENCES "PayrollAdjustment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayslipDetail" ADD CONSTRAINT "PayslipDetail_payrollItemId_fkey" FOREIGN KEY ("payrollItemId") REFERENCES "PayrollItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayslipDetail" ADD CONSTRAINT "PayslipDetail_adjustmentId_fkey" FOREIGN KEY ("adjustmentId") REFERENCES "PayrollAdjustment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAuditLog" ADD CONSTRAINT "PayrollAuditLog_payrollId_fkey" FOREIGN KEY ("payrollId") REFERENCES "Payroll"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAuditLog" ADD CONSTRAINT "PayrollAuditLog_payslipId_fkey" FOREIGN KEY ("payslipId") REFERENCES "Payslip"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAuditLog" ADD CONSTRAINT "PayrollAuditLog_actedById_fkey" FOREIGN KEY ("actedById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAdjustment" ADD CONSTRAINT "PayrollAdjustment_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAdjustment" ADD CONSTRAINT "PayrollAdjustment_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAdjustmentTarget" ADD CONSTRAINT "PayrollAdjustmentTarget_adjustmentId_fkey" FOREIGN KEY ("adjustmentId") REFERENCES "PayrollAdjustment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAdjustmentTarget" ADD CONSTRAINT "PayrollAdjustmentTarget_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAdjustmentTarget" ADD CONSTRAINT "PayrollAdjustmentTarget_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvanceBatch" ADD CONSTRAINT "SalaryAdvanceBatch_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvanceBatchTarget" ADD CONSTRAINT "SalaryAdvanceBatchTarget_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "SalaryAdvanceBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvanceBatchTarget" ADD CONSTRAINT "SalaryAdvanceBatchTarget_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvanceBatchTarget" ADD CONSTRAINT "SalaryAdvanceBatchTarget_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvance" ADD CONSTRAINT "SalaryAdvance_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvance" ADD CONSTRAINT "SalaryAdvance_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "SalaryAdvanceBatch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvance" ADD CONSTRAINT "SalaryAdvance_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvance" ADD CONSTRAINT "SalaryAdvance_disbursedById_fkey" FOREIGN KEY ("disbursedById") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvance" ADD CONSTRAINT "SalaryAdvance_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvanceDeduction" ADD CONSTRAINT "SalaryAdvanceDeduction_advanceId_fkey" FOREIGN KEY ("advanceId") REFERENCES "SalaryAdvance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryAdvanceDeduction" ADD CONSTRAINT "SalaryAdvanceDeduction_payslipId_fkey" FOREIGN KEY ("payslipId") REFERENCES "Payslip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

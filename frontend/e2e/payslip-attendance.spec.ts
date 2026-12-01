import { expect, test } from "@playwright/test"

test.use({ channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL })

test("shows daily attendance from payroll details in the employee payslip", async ({ page }) => {
  const payroll = {
    id: "payroll-1",
    periodMonth: 6,
    periodYear: 2026,
    status: "approved",
    totalAmount: 9000000,
    createdAt: "2026-06-30T00:00:00.000Z",
  }
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.startsWith("/src/")) return route.continue()
    let data: unknown = []
    if (path.endsWith("/auth/me")) {
      data = {
        employee: {
          id: "employee-1",
          email: "employee@example.test",
          fullName: "Nhân viên",
          roles: ["admin"],
          permissions: ["payroll.read"],
        },
      }
    } else if (path.endsWith("/notifications")) {
      data = { notifications: [], unreadCount: 0 }
    } else if (path.endsWith("/payrolls")) {
      data = [payroll]
    } else if (path.endsWith("/payrolls/payroll-1")) {
      data = {
        ...payroll,
        payslips: [
          {
            id: "payslip-1",
            payrollId: "payroll-1",
            employeeId: "employee-1",
            employee: { id: "employee-1", fullName: "Nhân viên", email: "employee@example.test" },
            periodMonth: 6,
            periodYear: 2026,
            status: "approved",
            netSalary: 9000000,
            totalAdditions: 10000000,
            totalDeductions: 1000000,
            workingDays: 1,
            absentDays: 1,
            overtimeMinutes: 120,
            details: [
              { componentId: "salary", name: "Lương cơ bản", type: "addition", value: 10000000 },
              { componentId: "insurance", name: "Bảo hiểm", type: "deduction", value: 1000000 },
            ],
            dailyWorkLogs: [
              {
                date: "2026-06-01",
                dayOfMonth: 1,
                shiftName: "Ca hành chính",
                status: "overtime",
                workHours: 10,
                overtimeMinutes: 120,
                lateMinutes: 0,
                earlyLeaveMinutes: 0,
              },
              {
                date: "2026-06-02",
                dayOfMonth: 2,
                shiftName: "Ca hành chính",
                status: "absent",
                workHours: 0,
                overtimeMinutes: 0,
                lateMinutes: 0,
                earlyLeaveMinutes: 0,
              },
            ],
          },
        ],
      }
    }
    await route.fulfill({ json: { data, error: null, meta: null } })
  })

  await page.goto("/payroll/list")
  const payrollRow = page.getByRole("row").filter({ hasText: "Tháng 6/2026" })
  const actions = payrollRow.getByRole("button", { name: "Thao tác" })
  const detailHeading = page.getByRole("heading", { name: "Payroll Details" })

  await actions.click()
  await expect(page.getByRole("menuitem", { name: "Xem chi tiết" })).toBeVisible()
  await expect(detailHeading).toHaveCount(0)
  await page.getByRole("menuitem", { name: "Xem chi tiết" }).click()
  await expect(detailHeading).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(detailHeading).toHaveCount(0)

  await actions.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menuitem", { name: "Xem chi tiết" })).toBeVisible()
  await expect(detailHeading).toHaveCount(0)
  await page.keyboard.press("Escape")

  await payrollRow.focus()
  await page.keyboard.press("Enter")
  await expect(detailHeading).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(detailHeading).toHaveCount(0)

  await payrollRow.click()
  await expect(page.getByRole("heading", { name: "Payroll Details" })).toBeVisible({
    timeout: 5000,
  })
  await page.getByRole("row").filter({ hasText: "employee@example.test" }).click()
  await expect(page.getByText("Chi tiết phiếu lương")).toBeVisible()
  await expect(page.getByText("Ngày công", { exact: true }).locator("..")).toContainText("1")
  await expect(page.getByText("Vắng mặt", { exact: true }).locator("..")).toContainText("1")
  await expect(page.getByText("Tăng ca (phút)").locator("..")).toContainText("120")
  const overtimeRow = page.getByRole("row").filter({ hasText: "2026-06-01" })
  for (const text of ["Ca hành chính", "Tăng ca", "10 giờ", "120 phút"]) {
    await expect(overtimeRow).toContainText(text)
  }
  await expect(page.getByRole("row").filter({ hasText: "2026-06-02" })).toContainText("Vắng")
  await expect(page.getByText("Chưa có dữ liệu công theo ngày.")).toHaveCount(0)
  await page.getByRole("tab", { name: /Thu nhập/ }).click()
  await expect(page.getByText("Lương cơ bản")).toBeVisible()
  await page.getByRole("tab", { name: /Khấu trừ/ }).click()
  await expect(page.getByText("Bảo hiểm")).toBeVisible()
})

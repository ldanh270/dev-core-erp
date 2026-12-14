import type { ErrorsDictionary } from "../vi/errors"

/** English error page strings matching `viErrors` keys. */
export const enErrors: ErrorsDictionary = {
  notFound: {
    badge: "ERROR 404 • PAGE NOT FOUND",
    title: "Page Not Found",
    description:
      "The link may be broken, the page may have been removed, or your account does not have permission to access it.",
    goDashboard: "Back to Dashboard",
    goLogin: "Go to Login",
    goBack: "Go Back",
    quickLinks: {
      employees: "Employees",
      attendance: "Attendance",
      payroll: "Payroll",
      projects: "Projects",
      applications: "Applications",
      login: "Sign in to System",
    },
  },
}

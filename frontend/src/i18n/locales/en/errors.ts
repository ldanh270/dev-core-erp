import type { ErrorsDictionary } from "../vi/errors"

/** English error page, runtime fallback, and error boundary strings matching `viErrors` keys. */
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
  runtime: {
    serverError: "A system error occurred. Please try again later.",
    serverErrorWithCode:
      "A system error occurred. Please try again later. (Error ID: {{requestId}})",
    fallbackError: "An error occurred",
    networkError: "Unable to connect to the server. Please check your network and try again.",
  },
  boundary: {
    title: "Something went wrong",
    description:
      "The application encountered an unexpected error. Please reload the page or contact an administrator if the issue persists.",
    reload: "Reload page",
    devErrorTitle: "Error Message (Dev Only):",
    devStackTitle: "Component Stack Trace (Dev Only):",
  },
  authUnavailable: {
    title: "Unable to verify permissions",
    description:
      "The authentication server is temporarily unavailable. Your active session has been preserved.",
    retry: "Retry",
  },
}

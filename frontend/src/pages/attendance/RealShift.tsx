import { ROUTES } from "@/config/routes.config"

import { Navigate } from "react-router-dom"

/**
 * Route entry page for the daily real-shift attendance scanner and punch log view.
 */
export default function RealShift() {
  return <Navigate to={ROUTES.DASHBOARD} replace />
}

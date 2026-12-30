import type { IRouteConfig } from "@/routes"

import { Fragment, type ReactNode } from "react"

import { Outlet, Route } from "react-router-dom"

import { ProtectedRoute } from "./ProtectedRoute"

/**
 * Wraps a protected page component with authentication, RBAC permission guard, and shared layout chrome.
 */
export const renderPrivateRoute = (
  route: IRouteConfig,
  index: number,
  keyPrefix: string,
): ReactNode => {
  const Layout = route.layout || Fragment
  const Page = route.component

  return route.children?.length ? (
    <Route
      key={`${keyPrefix}-${index}`}
      path={route.path}
      element={
        <ProtectedRoute
          requiredPermissions={route.permissions}
          anyPermissions={route.anyPermissions}
          requiredRoles={route.roles}
        >
          <Layout>
            <Outlet />
          </Layout>
        </ProtectedRoute>
      }
    >
      {route.children.map((child, ci) => renderPrivateRoute(child, ci, `${keyPrefix}-${index}`))}
    </Route>
  ) : !Page ? null : (
    <Route
      key={`${keyPrefix}-${index}`}
      path={route.path}
      element={
        <ProtectedRoute
          requiredPermissions={route.permissions}
          anyPermissions={route.anyPermissions}
          requiredRoles={route.roles}
        >
          <Layout>
            <Page />
          </Layout>
        </ProtectedRoute>
      }
    />
  )
}

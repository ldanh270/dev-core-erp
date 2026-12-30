import Header from "@/components/layouts/Header"
import Sidebar from "@/components/layouts/Sidebar"
import { useSyncActiveSubsystem } from "@/hooks/use-sync-active-subsystem"

import type { ReactNode } from "react"

interface IMainLayoutProps {
  children?: ReactNode
}

/**
 * Authenticated application shell rendering the collapsible sidebar, top header bar, and scrollable content outlet.
 * UI only; subsystem route synchronization lives in `useSyncActiveSubsystem`.
 *
 * @param props - Child route elements to render inside the workspace frame.
 */
export default function MainLayout({ children }: IMainLayoutProps) {
  useSyncActiveSubsystem()

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      <Sidebar className="hidden md:flex shrink-0" />
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Header />
        <main className="relative flex-1 min-h-0 overflow-y-auto overflow-x-hidden min-w-0 flex flex-col">
          {children}
        </main>
      </div>
    </div>
  )
}

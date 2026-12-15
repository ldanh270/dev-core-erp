import HeaderBreadcrumb from "@/components/layouts/HeaderBreadcrumb"
import { LanguageSwitcher } from "@/components/layouts/LanguageSwitcher"
import NotificationPanel from "@/components/layouts/NotificationPanel"
import Sidebar from "@/components/layouts/Sidebar"
import ThemeToggle from "@/components/layouts/ThemeToggle"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useAuthStore } from "@/store/auth-store.ts"
import { useSidebarStore } from "@/store/sidebar-store"

import { useState } from "react"

import { Menu, PanelLeft, X } from "lucide-react"

/**
 * Header component
 * Slim orchestrator managing mobile menu, sidebar toggle, breadcrumb, and actions.
 * Height: 72px (h-18)
 */
export default function Header() {
  const { isAuthenticated } = useAuthStore()
  const { toggleSidebar } = useSidebarStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (!isAuthenticated) return null

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center border-b border-border bg-background px-page-x text-foreground shadow-none">
      <div className="flex w-full min-w-0 items-center justify-between gap-2">
        {/* Left: Mobile Trigger + Desktop Toggle + Breadcrumb */}
        <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-4">
          <div className="flex shrink-0 items-center md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="-ml-2 text-muted-foreground"
                  aria-label="Open navigation menu"
                >
                  <Menu size={20} strokeWidth={1.5} />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                showCloseButton={false}
                className="w-[min(85vw,288px)] max-w-72 border-r-0 p-0"
              >
                <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                <Sidebar
                  isMobile
                  onNavClick={() => {
                    setMobileMenuOpen(false)
                  }}
                  headerTrailing={
                    <SheetClose asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="bg-secondary/80 text-muted-foreground hover:text-foreground"
                        aria-label="Close navigation menu"
                      >
                        <X size={16} />
                      </Button>
                    </SheetClose>
                  }
                  className="h-full border-r-0"
                />
              </SheetContent>
            </Sheet>
          </div>

          <div className="hidden shrink-0 items-center md:flex">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={toggleSidebar}
              className="-ml-2 text-muted-foreground"
              aria-label="Toggle Sidebar"
            >
              <PanelLeft size={20} strokeWidth={1.5} />
            </Button>
          </div>

          <div className="mx-1 hidden h-5 w-px shrink-0 bg-border md:block" />

          <HeaderBreadcrumb />
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
          <NotificationPanel />
        </div>
      </div>
    </header>
  )
}

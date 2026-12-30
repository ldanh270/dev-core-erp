import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ROUTES } from "@/config/routes.config"
import { useAuth } from "@/hooks/use-auth.ts"
import { useLocale } from "@/hooks/use-locale"
import { useAuthStore } from "@/store/auth-store.ts"
import { useSidebarStore } from "@/store/sidebar-store"

import { ChevronsUpDown, History, LogOut, User as UserIcon } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

/** Props accepted by `UserMenu`. */
interface IUserMenuProps {
  /** Overrides sidebar collapse state when rendered inside a fixed-width container. */
  collapsed?: boolean
  /** Switches dropdown placement to open above the trigger on mobile viewports. */
  isMobile?: boolean
}

/**
 * Renders the authenticated user's avatar trigger and profile/logout dropdown in the sidebar footer.
 *
 * @param props - Optional collapse and mobile placement overrides (`IUserMenuProps`).
 */
export default function UserMenu({ collapsed, isMobile = false }: IUserMenuProps = {}) {
  const navigate = useNavigate()
  const { t } = useLocale()
  const { logout, isLoggingOut } = useAuth()
  const { user } = useAuthStore()
  const { isCollapsed: storeCollapsed } = useSidebarStore()
  const isCollapsed = collapsed !== undefined ? collapsed : storeCollapsed

  const userMenuItems = [
    { icon: UserIcon, label: t("navigation:userMenu.profile"), to: ROUTES.HRM.PROFILE },
    { icon: History, label: t("navigation:userMenu.loginHistory"), to: ROUTES.HRM.LOGIN_HISTORY },
  ]

  const handleLogout = async () => {
    try {
      await logout()
      navigate(ROUTES.AUTH.LOGIN)
    } catch {
      // Logout failure feedback and session cleanup are managed by `useAuth`.
    }
  }

  const userInitial = user?.fullName?.charAt(0).toUpperCase() || "U"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`flex min-w-0 items-center rounded-lg text-sm transition-all duration-300 hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${
            isCollapsed ? "w-full justify-center p-0" : "w-full justify-between gap-2.5 p-2"
          }`}
          title={isCollapsed ? user?.fullName : undefined}
        >
          <div
            className={`flex min-w-0 flex-1 items-center overflow-hidden ${isCollapsed ? "justify-center" : "gap-2.5"}`}
          >
            <div className="flex size-8  shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
              {userInitial}
            </div>
            {!isCollapsed && (
              <div className="flex min-w-0 flex-1 flex-col items-start overflow-hidden text-left leading-tight">
                <span
                  className="w-full truncate text-sm font-medium text-foreground"
                  title={user?.fullName || undefined}
                >
                  {user?.fullName || t("common:labels.user")}
                </span>
                <span
                  className="mt-0.5 w-full truncate text-xs text-muted-foreground"
                  title={user?.email || undefined}
                >
                  {user?.email || "user@example.com"}
                </span>
              </div>
            )}
          </div>
          {!isCollapsed && <ChevronsUpDown size={16} className="shrink-0 text-muted-foreground" />}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={isMobile ? "start" : isCollapsed ? "center" : "end"}
        alignOffset={isMobile || isCollapsed ? 0 : 4}
        side={isMobile ? "top" : "right"}
        sideOffset={isMobile ? 8 : isCollapsed ? 12 : 8}
        className="w-56 rounded-xl"
      >
        <DropdownMenuLabel className="px-3 py-2 font-normal">
          <p className="text-xs text-muted-foreground">{t("navigation:userMenu.signedInAs")}</p>
          <p className="mt-1 truncate text-sm font-medium text-foreground">{user?.fullName}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{user?.email}</p>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {userMenuItems.map((item) => {
          const Icon = item.icon
          return (
            <DropdownMenuItem key={item.to} asChild className="cursor-pointer gap-3 px-3 py-2">
              <Link to={item.to} className="w-full">
                <Icon size={14} strokeWidth={1.5} />
                <span>{item.label}</span>
              </Link>
            </DropdownMenuItem>
          )
        })}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="cursor-pointer gap-3 px-3 py-2 text-destructive focus:bg-destructive/10 focus:text-destructive"
        >
          <LogOut size={14} strokeWidth={1.5} />
          <span>
            {isLoggingOut ? t("navigation:userMenu.loggingOut") : t("navigation:userMenu.logout")}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

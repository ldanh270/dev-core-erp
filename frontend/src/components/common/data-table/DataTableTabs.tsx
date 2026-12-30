import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"
import { cn } from "@/lib/utils"

import type { IDataTableTabItem } from "../data-table.types"

/** Props accepted by `DataTableTabs`. */
export interface IDataTableTabsProps {
  items: IDataTableTabItem[]
  activeTab: string
  onTabChange: (id: string) => void
  onTabHover?: (id: string) => void
}

/**
 * Renders the horizontal tab bar above a `DataTablePage` grid with optional count pills
 * and hover/focus prefetch callbacks for inactive tabs.
 *
 * @param props - Tab items, active tab key, and selection/prefetch callbacks (`IDataTableTabsProps`).
 */
export function DataTableTabs({ items, activeTab, onTabChange, onTabHover }: IDataTableTabsProps) {
  const { locale } = useLocale()
  return (
    <nav className="flex items-center gap-1 border-b border-border bg-card px-0 overflow-x-auto overflow-y-hidden scrollbar-none [&::-webkit-scrollbar]:hidden shrink-0 relative">
      {items.map((tab) => {
        const isActive = activeTab === tab.id
        const TabIcon = tab.icon
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              onTabChange(tab.id)
            }}
            onMouseEnter={
              onTabHover && !isActive
                ? () => {
                    onTabHover(tab.id)
                  }
                : undefined
            }
            onFocus={
              onTabHover && !isActive
                ? () => {
                    onTabHover(tab.id)
                  }
                : undefined
            }
            className={cn(
              "relative flex h-row-tabs items-center gap-2 px-4 text-sm/5 font-medium transition-colors whitespace-nowrap cursor-pointer",
              isActive
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {TabIcon && <TabIcon className="size-4 shrink-0" />}
            <span>{translateUiLabel(tab.label, locale)}</span>
            {tab.count !== undefined && (
              <span
                className={cn(
                  "rounded-full h-5 min-w-5 px-2 flex items-center justify-center text-xs font-semibold border leading-none",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted text-muted-foreground border-border",
                )}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <div className="absolute bottom-0 inset-x-0 h-0.5 bg-primary rounded-t-full" />
            )}
          </button>
        )
      })}
    </nav>
  )
}

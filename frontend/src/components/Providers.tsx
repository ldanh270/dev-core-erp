import { TooltipProvider } from "@/components/ui/tooltip"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { i18n } from "@/i18n"

import type { ReactNode } from "react"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { I18nextProvider } from "react-i18next"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: SYSTEM_CONFIG.QUERY.STALE_TIME_MS,
    },
  },
})

/**
 * Composes application-level React context providers (TanStack Query, Theme, Auth/Confirm, Tooltip).
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>{children}</TooltipProvider>
      </QueryClientProvider>
    </I18nextProvider>
  )
}

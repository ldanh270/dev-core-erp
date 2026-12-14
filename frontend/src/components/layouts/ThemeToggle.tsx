import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useLocale } from "@/hooks/use-locale"
import { useTheme } from "@/hooks/use-theme"

import { Moon, Sun } from "lucide-react"

/**
 * ThemeToggle — Single button to switch between light and dark mode.
 */
export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme()
  const { t } = useLocale()

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleTheme}
            className="text-muted-foreground"
          >
            {isDark ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isDark ? t("navigation:theme.lightMode") : t("navigation:theme.darkMode")}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

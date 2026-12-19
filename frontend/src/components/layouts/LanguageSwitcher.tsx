import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLocale } from "@/hooks/use-locale"

import { Check, Globe } from "lucide-react"

/**
 * Dumb UI language switcher allowing users to toggle between Vietnamese and English.
 * State and persistence live in `useLocale`.
 */
export function LanguageSwitcher() {
  const { locale, currentOption, locales, setLocale, t } = useLocale()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={t("language.switchAriaLabel")}
          className="h-9 gap-1.5 rounded-full px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <Globe className="size-4" />
          <span>{currentOption.shortLabel}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36 rounded-xl">
        {locales.map((option) => (
          <DropdownMenuItem
            key={option.code}
            onClick={() => setLocale(option.code)}
            className="flex items-center justify-between text-xs cursor-pointer"
          >
            <span>{option.label}</span>
            {locale === option.code && <Check className="size-3.5 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

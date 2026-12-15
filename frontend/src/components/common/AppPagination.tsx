import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

export interface IAppPaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  totalItems?: number
  itemsPerPage?: number
  onItemsPerPageChange?: (limit: number) => void
  pageSizeOptions?: number[]
  className?: string
}

/** Renders shared pagination controls with optional page-size selection. Always visible across all states. */
export function AppPagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage = 10,
  onItemsPerPageChange,
  pageSizeOptions = [10, 20, 50, 100],
  className,
}: IAppPaginationProps) {
  const { t } = useLocale()
  const effectiveTotalPages = Math.max(1, totalPages || 1)
  const safeCurrentPage = Math.min(Math.max(1, currentPage || 1), effectiveTotalPages)
  const safeTotalItems = totalItems ?? 0

  // Build page number array (maximum 5 pages around the current page)
  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = []

    if (effectiveTotalPages <= 5) {
      for (let i = 1; i <= effectiveTotalPages; i++) {
        pages.push(i)
      }
      return pages
    }

    pages.push(1)

    if (safeCurrentPage > 3) {
      pages.push("ellipsis")
    }

    const start = Math.max(2, safeCurrentPage - 1)
    const end = Math.min(effectiveTotalPages - 1, safeCurrentPage + 1)

    for (let i = start; i <= end; i++) {
      pages.push(i)
    }

    if (safeCurrentPage < effectiveTotalPages - 2) {
      pages.push("ellipsis")
    }

    if (effectiveTotalPages > 1) {
      pages.push(effectiveTotalPages)
    }

    return pages
  }

  const startItemIndex = safeTotalItems > 0 ? (safeCurrentPage - 1) * itemsPerPage + 1 : 0
  const endItemIndex =
    safeTotalItems > 0 ? Math.min(safeCurrentPage * itemsPerPage, safeTotalItems) : 0

  const effectivePageSizeOptions = Array.from(new Set([...pageSizeOptions, itemsPerPage])).sort(
    (a, b) => a - b,
  )

  const isPrevDisabled = safeCurrentPage <= 1
  const isNextDisabled = safeCurrentPage >= effectiveTotalPages

  return (
    <div
      className={cn(
        "flex min-h-row-pagination shrink-0 flex-col items-center justify-between gap-2.5 border-t border-border bg-card px-toolbar-x py-2.5 text-xs text-muted-foreground sm:flex-row sm:gap-4 sm:py-2",
        className,
      )}
    >
      {/* Page size selector & total items counter */}
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-muted-foreground sm:justify-start">
        {onItemsPerPageChange && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {t("pagination.show")}
            </span>
            <Select
              value={itemsPerPage.toString()}
              onValueChange={(val) => {
                onItemsPerPageChange(Number(val))
              }}
            >
              <SelectTrigger
                size="sm"
                className="w-20 bg-background rounded-full text-xs font-medium px-3 shadow-none border-border"
              >
                <SelectValue placeholder={itemsPerPage.toString()} />
              </SelectTrigger>
              <SelectContent>
                {effectivePageSizeOptions.map((opt) => (
                  <SelectItem key={opt} value={opt.toString()}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {totalItems !== undefined && (
          <div className="text-center sm:text-left text-xs font-medium text-muted-foreground">
            {safeTotalItems === 0 ? "0" : `${startItemIndex}-${endItemIndex}`} {t("pagination.of")}{" "}
            <span className="font-semibold text-foreground">{safeTotalItems}</span>
          </div>
        )}
      </div>

      {/* Page navigation controls - always visible for structural consistency */}
      <div className="flex max-w-full items-center">
        <Pagination className="justify-center sm:justify-end">
          <PaginationContent className="flex-wrap justify-center gap-1">
            <PaginationItem>
              <PaginationPrevious
                href="#"
                text={t("pagination.previous")}
                aria-label={t("pagination.previousAriaLabel")}
                onClick={(e) => {
                  e.preventDefault()
                  if (!isPrevDisabled) onPageChange(safeCurrentPage - 1)
                }}
                className={cn(
                  "text-xs font-medium text-muted-foreground hover:text-foreground",
                  isPrevDisabled && "opacity-50 pointer-events-none cursor-not-allowed",
                )}
                aria-disabled={isPrevDisabled}
                title={t("pagination.previousTitle")}
              />
            </PaginationItem>

            {getPageNumbers().map((page, index) => {
              if (page === "ellipsis") {
                return (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                )
              }

              const isPageActive = page === safeCurrentPage

              return (
                <PaginationItem key={`page-${page}`}>
                  <PaginationLink
                    href="#"
                    isActive={isPageActive}
                    size="icon"
                    onClick={(e) => {
                      e.preventDefault()
                      if (page !== safeCurrentPage) onPageChange(page)
                    }}
                    className={cn(
                      "aspect-square min-w-8 min-h-8 p-1.5 rounded-full text-xs flex items-center justify-center transition-colors",
                      isPageActive
                        ? "bg-primary text-primary-foreground font-semibold hover:bg-primary/90"
                        : "font-medium text-muted-foreground hover:text-foreground hover:bg-muted",
                    )}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              )
            })}

            <PaginationItem>
              <PaginationNext
                href="#"
                text={t("pagination.next")}
                aria-label={t("pagination.nextAriaLabel")}
                onClick={(e) => {
                  e.preventDefault()
                  if (!isNextDisabled) onPageChange(safeCurrentPage + 1)
                }}
                className={cn(
                  "text-xs font-medium text-muted-foreground hover:text-foreground",
                  isNextDisabled && "opacity-50 pointer-events-none cursor-not-allowed",
                )}
                aria-disabled={isNextDisabled}
                title={t("pagination.nextTitle")}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}

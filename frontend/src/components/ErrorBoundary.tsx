import { Button } from "@/components/ui/button"
import { i18n } from "@/i18n"

import type { ErrorInfo, ReactNode } from "react"
import { Component } from "react"

/** Props accepted by `ErrorBoundary`. */
interface IErrorBoundaryProps {
  children: ReactNode
}

/** Internal error capture state managed by `ErrorBoundary`. */
interface IErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

/**
 * Top-level React Error Boundary that catches unhandled render exceptions.
 * Displays a safe generic fallback in production and diagnostic details only in development.
 */
export class ErrorBoundary extends Component<IErrorBoundaryProps, IErrorBoundaryState> {
  public state: IErrorBoundaryState = {
    hasError: false,
    error: null,
    errorInfo: null,
  }

  /** Transitions the boundary into its fallback state when a descendant throws during render. */
  public static getDerivedStateFromError(error: Error): IErrorBoundaryState {
    return { hasError: true, error, errorInfo: null }
  }

  /** Captures component stack metadata for development diagnostics without leaking internals to production UI. */
  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("Uncaught render error:", error, errorInfo)
    }
    this.setState({
      error,
      errorInfo,
    })
  }

  /** Renders child nodes normally or the recovery screen when an uncaught render error occurred. */
  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-8 font-sans">
          <div className="w-full max-w-2xl space-y-4 rounded-xl border border-destructive/20 bg-background p-6 shadow-lg">
            <div className="flex items-center gap-3 border-b border-destructive/10 pb-3 text-destructive">
              <span className="text-xl font-bold">{i18n.t("errors:boundary.title")}</span>
            </div>

            <p className="text-sm text-muted-foreground">{i18n.t("errors:boundary.description")}</p>

            {import.meta.env.DEV && this.state.error && (
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  {i18n.t("errors:boundary.devErrorTitle")}
                </p>
                <pre className="max-h-28 overflow-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs text-destructive">
                  {this.state.error.toString()}
                </pre>
              </div>
            )}

            {import.meta.env.DEV && this.state.errorInfo && (
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  {i18n.t("errors:boundary.devStackTitle")}
                </p>
                <pre className="max-h-72 overflow-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs text-muted-foreground">
                  {this.state.errorInfo.componentStack}
                </pre>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  window.location.reload()
                }}
              >
                {i18n.t("errors:boundary.reload")}
              </Button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

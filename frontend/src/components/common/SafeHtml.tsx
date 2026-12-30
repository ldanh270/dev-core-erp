import { useSafeHtml } from "@/hooks/common/use-safe-html"

import type React from "react"

/** Props contract for `SafeHtml`. */
export interface ISafeHtmlProps {
  /** Raw HTML markup string to sanitize and render as safe React elements. */
  content: string
  /** Optional wrapper classes applied to the container `<div>`. */
  className?: string
}

/**
 * Renders untrusted HTML safely as React elements without `dangerouslySetInnerHTML`.
 * UI only; DOMPurify sanitization and DOM-to-React conversion live in `useSafeHtml`.
 *
 * @param props - Untrusted HTML payload and optional wrapper styling (`ISafeHtmlProps`).
 */
export const SafeHtml: React.FC<ISafeHtmlProps> = ({ content, className }) => {
  const reactNodes = useSafeHtml(content)

  return <div className={className}>{reactNodes}</div>
}

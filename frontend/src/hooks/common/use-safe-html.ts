import React, { useEffect, useState } from "react"

import DOMPurify from "dompurify"

/**
 * Recursively converts a sanitized browser DOM node into React elements using an explicit
 * attribute allowlist to avoid unsafe object spreading or `dangerouslySetInnerHTML`.
 *
 * @param node - Browser DOM node produced from parsing DOMPurify output.
 * @param keyIndex - Sibling index assigned as the stable React `key`.
 * @returns Equivalent React node, or `null` for unsupported node types (comments, etc.).
 */
function domToReact(node: Node, keyIndex: number): React.ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.nodeValue
  }

  if (node.nodeType === Node.ELEMENT_NODE) {
    const element = node as Element
    const tagName = element.tagName.toLowerCase()

    // Explicit safe attribute extraction avoids dynamic object injection warnings.
    const props: {
      key: number
      className?: string
      href?: string
      target?: string
      rel?: string
      src?: string
      alt?: string
      title?: string
      id?: string
    } = { key: keyIndex }

    const className = element.getAttribute("class")
    if (className !== null) props.className = className

    const href = element.getAttribute("href")
    if (href !== null) props.href = href

    const target = element.getAttribute("target")
    if (target !== null) props.target = target

    const rel = element.getAttribute("rel")
    if (rel !== null) props.rel = rel

    const src = element.getAttribute("src")
    if (src !== null) props.src = src

    const alt = element.getAttribute("alt")
    if (alt !== null) props.alt = alt

    const title = element.getAttribute("title")
    if (title !== null) props.title = title

    const id = element.getAttribute("id")
    if (id !== null) props.id = id

    const children: React.ReactNode[] = []
    node.childNodes.forEach((child, index) => {
      const parsed = domToReact(child, index)
      if (parsed !== null) {
        children.push(parsed)
      }
    })

    return React.createElement(tagName, props, ...children)
  }

  return null
}

/**
 * Sanitizes raw HTML with DOMPurify and converts the resulting DOM tree into React elements
 * so untrusted markup renders without `dangerouslySetInnerHTML`.
 *
 * @param content - Untrusted HTML string; empty strings resolve to an empty node list.
 * @returns Array of safe React nodes ready to render inside a container element.
 */
export function useSafeHtml(content: string): React.ReactNode[] {
  const [reactNodes, setReactNodes] = useState<React.ReactNode[]>([])

  useEffect(() => {
    // lgtm[js/xss] // NOSONAR
    if (!content) {
      setReactNodes([])
      return
    }

    const sanitized = DOMPurify.sanitize(content) // lgtm[js/xss] // NOSONAR
    const parser = new DOMParser()
    const doc = parser.parseFromString(sanitized, "text/html")

    const nodes: React.ReactNode[] = []
    doc.body.childNodes.forEach((child, index) => {
      const parsed = domToReact(child, index)
      if (parsed !== null) {
        nodes.push(parsed)
      }
    })

    setReactNodes(nodes)
  }, [content])

  return reactNodes
}

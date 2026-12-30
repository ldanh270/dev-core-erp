import App from "@/App.tsx"
import { ErrorBoundary } from "@/components/ErrorBoundary.tsx"
import { Providers } from "@/components/Providers.tsx"

import { StrictMode } from "react"

import { createRoot } from "react-dom/client"

import "./index.css"

/**
 * Application bootstrap entry point mounting the React root inside `StrictMode`,
 * global `ErrorBoundary`, and shared context `Providers`.
 * Fails fast if the `#root` mount element is missing from `index.html`.
 */
const rootElement = document.getElementById("root")
if (!rootElement) {
  throw new Error("Root mount element #root was not found in index.html")
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary>
      <Providers>
        <App />
      </Providers>
    </ErrorBoundary>
  </StrictMode>,
)

import js from "@eslint/js"
import betterTailwindcss from "eslint-plugin-better-tailwindcss"
import reactPlugin from "eslint-plugin-react"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import securityPlugin from "eslint-plugin-security"
import globals from "globals"
import tseslint from "typescript-eslint"

export default tseslint.config(
  { ignores: ["dist", "**/*.d.ts", "node_modules"] },
  {
    files: ["**/*.{ts,tsx,js,jsx}"],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      securityPlugin.configs.recommended, // Codacy security baseline rules
    ],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
    },
    rules: {
      // Allow intentionally unused bindings prefixed with underscore (e.g. _req)
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      "no-console": ["warn", { allow: ["warn", "error"] }], // Prevent debug log leakage
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"], // Frontend source scope
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      "better-tailwindcss": betterTailwindcss,
    },
    languageOptions: {
      globals: {
        ...globals.browser, // Browser globals only for frontend
      },
    },
    rules: {
      ...reactPlugin.configs.recommended.rules,
      ...reactPlugin.configs["jsx-runtime"].rules, // React 17+ automatic JSX runtime
      ...reactHooks.configs.recommended.rules,
      // Form state is initialized when dialogs and routes receive new inputs.
      // These controlled resets are intentional; React Compiler cannot infer them safely.
      "react-hooks/set-state-in-effect": "off",
      "react/no-unescaped-entities": "warn",
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "better-tailwindcss/enforce-canonical-classes": "error",
    },
    settings: {
      react: {
        version: "detect", // Auto-detect installed React version
      },
      "better-tailwindcss": {
        entryPoint: "src/index.css",
        rootFontSize: 16,
      },
    },
  },
)

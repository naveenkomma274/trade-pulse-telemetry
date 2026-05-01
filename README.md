# TradePulse POC 📈

A modern, high-availability trading dashboard built to demonstrate **Senior-level SDET and Backend Engineering** principles. This project focuses on observability, state management, and test-driven development (TDD) in a reactive environment.

## 🚀 Tech Stack
- **Frontend:** Vue 3 (Composition API)
- **Build Tool:** Vite 5 (ES Modules)
- **State Management:** Pinia (Store-based reactivity)
- **Styling:** Tailwind CSS v4
- **Testing Ready:** Integrated `data-test` attributes for Playwright/Cypress automation.

## 🛠️ Key Architectural Decisions
- **Unified Vite Pipeline:** Migrated from legacy PostCSS to `@tailwindcss/vite` for optimized build speeds.
- **Proxy-based Reactivity:** Utilized Vue 3 Proxies for real-time trade data injection.
- **SDET Observability:** Custom logging and data-hooks added specifically for E2E test synchronization.

## 📦 Installation & Setup
```bash
npm install
npm run dev
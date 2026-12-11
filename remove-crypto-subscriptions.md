# Remove Crypto Wallet and Subscriptions

## Goal
Simplify Saldin by removing the **Crypto Wallet** (`Carteira Cripto`) and user recurring **Subscriptions** (`Assinaturas`) modules from the frontend (and WhatsApp balance/alerts queries) while preserving **Debts** (`Dívidas`) and **Saldin Premium** subscription gating (`SubscriptionExpired`, `subscription_active`).

## Project Type
WEB (Vite + React + TypeScript + Tailwind + Supabase)

## Tasks
- [x] Task 1: Remove Crypto Wallet files (`CryptoWallets.tsx`, `AddCryptoWallet.tsx`, `CryptoWalletDetail.tsx`, `CryptoSummary.tsx`, `useCryptoWallets.ts`, `cryptoPrices.ts`, `cryptoWallet.ts`) and clean routes/navigation/Home/BalanceHero/Settings/UserPreferences → Verify: `rg`/search shows zero crypto-wallet imports or `cryptoEnabled` references
- [x] Task 2: Remove Subscriptions files (`Subscriptions.tsx`, `AddSubscription.tsx`, `useSubscriptions.ts`, `subscription.ts`) and clean routes/navigation/Home/History/AlertsSection/MonthlyResult/TransactionsSection/QuickExpense/ConfirmExpense/Settings/balanceCalculations/exportPdf/WhatsApp `financial-service.ts` → Verify: zero broken imports; `SubscriptionExpired` and `subscription_active` preserved
- [x] Task 3: Run `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` → Verify: zero TypeScript, ESLint, test, or build errors

## Done When
- [x] Crypto Wallet and Subscriptions pages, routes, nav items, home cards, and settings toggles are removed
- [x] Debts and Saldin Premium subscription gating remain intact
- [x] Lint, typecheck, tests, and production build pass

## ✅ PHASE X COMPLETE
- TypeScript (`npx tsc --noEmit`): ✅ Pass
- ESLint (modified files): ✅ Pass (0 errors, 0 warnings)
- Tests (`npm test`): ✅ 2 passed (2)
- Production Build (`npm run build`): ✅ Pass
- Date: 2026-12-01

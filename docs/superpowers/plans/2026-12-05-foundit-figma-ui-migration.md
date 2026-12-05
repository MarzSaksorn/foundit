# FoundIt Figma UI Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring all supplied FoundIt Figma screens into visual and interaction alignment while preserving the current auth, Supabase, RLS, privacy, and report persistence contracts.

**Architecture:** Keep `AppShell` as the owner of the Board’s applied filter state and data; use shared report-filter types/helpers for status-group and category semantics. Add focused, controlled filter/sidebar UI components where needed, while My Reports keeps local owner-scoped state. Apply the visual refresh through centralized CSS tokens and existing screen components; do not introduce backend/schema changes.

**Tech Stack:** React, TypeScript, Vite, HeroUI v3 / React Aria, Tailwind CSS v4, Vitest, Testing Library, Supabase JS (existing client only).

**Spec:** `docs/superpowers/specs/2026-12-05-foundit-figma-ui-migration-design.md`

## Global Constraints

- Refresh all supplied screen exports while retaining current functionality.
- Keep existing Lato/Josefin Sans/Noto Sans Thai families; tune their hierarchy only.
- Keep every existing category selectable and add `Valuables`; historical values remain visible/filterable without being removed from data.
- Keep raw report statuses and DB enum unchanged: Active = `approved`; Waiting = `pending`; Closed = `claimed`, `returned`, `rejected`, `archived`.
- Board defaults to Active. My Reports defaults to All statuses and remains owner-only.
- Board-owned non-public reports stay in a separate owner-only section; selected status group and other Board filters apply there. Never move them into public results.
- Desktop sidebar collapse is user-controlled and persisted locally. Missing/Found shortcuts apply the Board type filter; Board resets the type filter to All.
- Mobile filters are draft/apply: Apply commits; Cancel, Escape, and backdrop close discard; Clear resets to the current view default and keeps the sheet open.
- Retain all current admin settings capabilities and role-conditioned destinations. Defer the system-history screen and navigation entry.
- Do not change auth, roles, Supabase calls/contracts, DB schema/status enum, RLS, RPCs, private-claim/lead rules, photo access/storage, or report persistence.
- Preserve English/Thai behavior, keyboard operation, visible focus, reduced-motion support, and safe-area responsive layouts.
- Preserve pre-existing untracked `Figma/` exports and Thai PDF in `docs/`.

## Review Focus

- A selected Waiting/Closed filter must not expose another user’s pending/private report; pin this in App tests for both Board public results and the separate owner section.
- Empty or stale category/location values from existing rows must remain filterable; test dynamic option generation using loaded report categories and legacy fixture values.
- Mobile Cancel, Escape, and backdrop dismissal must discard unapplied values and restore focus; pin each dismissal path in the mobile filter tests.
- Reloading after collapsing the sidebar must restore the user preference, while unavailable/malformed local storage must safely render expanded; test both branches.
- Applying filters in My Reports must not change its owner-scoped dataset, report order, or lead-count actions; pin owner isolation and existing lead behavior in its component tests.

---

## File Structure

- Modify `src/lib/reports.ts`: UI filter types, status-group mapping, categories including Valuables, and pure report-filter helpers. Keep persisted `ReportStatus` intact.
- Modify `src/lib/reports.test.ts`: group mapping, filter behavior, and category compatibility assertions.
- Create `src/components/ReportFilterControls.tsx`: controlled desktop filter controls and mobile bottom-sheet/draft interaction shared by Board and My Reports.
- Create `src/components/ReportFilterControls.test.tsx`: selection, defaults, apply/discard/reset, keyboard/focus, and mobile-sheet behavior.
- Modify `src/App.tsx`: Board default/status filter semantics, separate owner-only section filtering, sidebar state/navigation shortcuts, and controlled filter wiring. Keep auth/data-loading/service boundaries unchanged.
- Modify `src/App.test.tsx`: Board visibility/status defaults, non-public owner section, sidebar toggle and shortcuts, role gates, and regressions.
- Modify `src/components/MyReportsView.tsx`: owner-scoped full-filter UI and per-view default state without changing the existing data/action props unless needed for categories/locations.
- Modify `src/components/MyReportsView.test.tsx`: category/location/date/status behavior, All default, order, owner list and lead actions.
- Modify `src/styles.css`: centralized design tokens and styling for shell, all exported screen patterns, cards, forms, status badges, mobile filter sheet and sidebar states.
- Modify `src/lib/i18n.ts`: matching English and Thai labels/actions/accessibility copy.
- Modify relevant component tests under `src/components/` only where visual/state behavior changes require assertions; no Supabase migrations or `src/lib/live-reports.ts` changes are planned.

## Tasks

### Task 1: Add explicit filter-group and category contracts

**Files:**
- Modify: `src/lib/reports.ts`
- Test: `src/lib/reports.test.ts`

**Interfaces:**
- Add `export type ReportStatusFilter = 'all' | 'active' | 'waiting' | 'closed'` for UI selection only; leave `ReportStatus` unchanged.
- Update `ReportFilters.status` to use `ReportStatusFilter`.
- Add `export function matchesReportStatusFilter(status: ReportStatus, filter: ReportStatusFilter): boolean` with the exact mapping in Global Constraints.
- Add `export function getReportFilterOptions(reports: Report[]): { categories: string[]; locations: string[] }`; return actual configured options (excluding the existing “All …” sentinel values) plus distinct values present in `reports`, preserving configured order then first-seen historical values. Do not duplicate values or mutate input.
- Add `Valuables` to the configured report categories while keeping all existing entries.

- [ ] **Step 1: Write failing tests** for `matchesReportStatusFilter`: `all` matches all six raw statuses; active matches only approved; waiting only pending; closed matches claimed/returned/rejected/archived. Add tests that filter options include Valuables, existing values, and an arbitrary category/location from loaded reports without duplicates.
- [ ] **Step 2: Run the focused tests** with `npm run test -- src/lib/reports.test.ts`; confirm the new assertions fail before implementation.
- [ ] **Step 3: Implement the UI filter type and helpers** in `src/lib/reports.ts`. Keep the DB-facing `ReportStatus` union untouched and keep `filterReports` pure.
- [ ] **Step 4: Run `npm run test -- src/lib/reports.test.ts`**; all status/category/location assertions pass.

### Task 2: Add shared desktop/mobile filter controls

**Files:**
- Create: `src/components/ReportFilterControls.tsx`
- Create: `src/components/ReportFilterControls.test.tsx`
- Modify: `src/lib/i18n.ts`
- Modify: `src/styles.css`

**Interfaces:**
- `ReportFilterControls` accepts `filters: ReportFilters`, `options: { categories: string[]; locations: string[] }`, `defaults: ReportFilters`, `onChange: (filters: ReportFilters) => void`, and a localized `label` string.
- Add `variant: 'board' | 'my-reports'` so control labels/counts may fit each screen while options and semantics stay shared.
- On desktop, control changes call `onChange` immediately. On mobile, opening copies the current filter values into draft state; Apply calls `onChange(draft)` and closes; Cancel/Escape/backdrop closes without calling `onChange`; Clear resets draft to `defaults` but leaves the sheet open.
- Search remains a separate input owned by the containing screen; the control component covers type/category/location/date/status.

- [ ] **Step 1: Write failing component tests** for desktop selections, mobile draft not applying before Apply, Apply commits, Cancel discards, Clear resets to supplied defaults, Escape/backdrop discards, and focus returns to the opener.
- [ ] **Step 2: Run `npm run test -- src/components/ReportFilterControls.test.tsx`** and confirm the new behavior fails.
- [ ] **Step 3: Implement controlled desktop controls and mobile sheet** using existing HeroUI/React Aria and CSS conventions; use semantic labels/expanded state, focus management, body scroll lock, safe-area padding, and existing reduced-motion preferences.
- [ ] **Step 4: Add English and Thai strings** for All/Active/Waiting/Closed, filter sheet title, Apply, Cancel, Clear, and accessible control names.
- [ ] **Step 5: Run the focused component tests** and verify all Apply/discard/focus assertions pass.

### Task 3: Wire Board status defaults, owner section, and sidebar interactions

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`
- Modify: `src/lib/i18n.ts`
- Modify: `src/styles.css`

**Interfaces:**
- Initialize Board filters with `status: 'active'`; retain all other existing defaults.
- Keep main Board results derived only from `reports` (the existing viewer-visible feed) and apply `matchesReportStatusFilter` after the other filters.
- Keep owner-only non-public submissions derived from `myReports`; filter by selected status group plus query/type/category/location/date. Render them separately from main results at all filter choices. Keep only the pre-existing non-public subset in this section (do not duplicate approved/claimed rows already represented in the main results).
- Sidebar sub-item click sets view to Board and `type` to `missing` or `found`; Board parent sets view to Board and type to `all`, preserving other filters.
- Desktop collapse uses a namespaced local-storage key; default expanded on unavailable/malformed storage. It must not depend on Supabase/profile state.

- [ ] **Step 1: Add failing App tests** asserting initial Board status is Active, Active excludes claimed reports, Closed includes closed statuses, and Waiting does not leak another user’s pending report into public results.
- [ ] **Step 2: Add failing owner-section tests** asserting an owned pending report appears only in the separate owner section under Waiting, disappears under other groups, and respects type/category/location/date/search; assert it never renders as a public card. Also assert approved/claimed rows already in main results are not duplicated in this non-public section.
- [ ] **Step 3: Add failing sidebar tests** for default expanded, collapse/expand aria state, persistence across remount, malformed/unavailable storage fallback, Missing/Found applying type filter, and Board resetting type to All while preserving other filters.
- [ ] **Step 4: Run `npm run test -- src/App.test.tsx`** and confirm the new cases fail.
- [ ] **Step 5: Implement Board filter and navigation wiring** using the helpers from Task 1 and controls from Task 2. Avoid changing auth, data fetching, roles, RLS, or service calls.
- [ ] **Step 6: Run `npm run test -- src/App.test.tsx`**; verify existing profile/admin role gates, report links, and private lead behavior still pass with the new tests.

### Task 4: Add full filters to owner-scoped My Reports

**Files:**
- Modify: `src/components/MyReportsView.tsx`
- Modify: `src/components/MyReportsView.test.tsx`
- Modify: `src/lib/i18n.ts`
- Modify: `src/styles.css`

**Interfaces:**
- Extend `MyReportsViewProps` with `filterOptions: { categories: string[]; locations: string[] }` if not derivable safely from the existing `reports` prop; do not replace or broaden the `reports` dataset.
- Keep My Reports filter state local, including search. Initialize `status` as `all`; use the shared filter helper/control and reset the mobile sheet to this all-status default.
- Preserve source order, summary counts, lead-count states, and `onOpenReport(reportId, focusLeadInbox)` behavior.

- [ ] **Step 1: Write failing component tests** for category, location, time, type, and grouped status filters; verify default All shows pending/approved/returned/rejected/archived owned reports and filtered states show only matching rows.
- [ ] **Step 2: Add tests** that search/filter do not mutate source order/data and that lead counts/actions remain available after filtering, including count-error behavior.
- [ ] **Step 3: Run `npm run test -- src/components/MyReportsView.test.tsx`** and confirm the new cases fail.
- [ ] **Step 4: Implement the shared filters** without changing owner scoping or the incoming report order.
- [ ] **Step 5: Run the focused test file** and ensure existing Thai-label, keyboard, and lead-inbox tests remain green.

### Task 5: Apply the Figma visual system across all depicted screens

**Files:**
- Modify: `src/styles.css`
- Modify: `src/App.tsx`
- Modify: `src/components/MyReportsView.tsx`
- Modify: `src/components/AccountSettingsView.tsx` and its test only if needed for presentation
- Modify: `src/components/SchoolSettingsView.tsx` and its test only if needed for presentation
- Modify: `src/components/LeadModal.tsx` and its test only if needed for presentation
- Modify: `src/lib/i18n.ts` only for copy additions required by the shown screens

**Interfaces:**
- No changes to report persistence, account/settings service props, auth or roles.
- Maintain the existing app route/view identifiers; no system-history item is added.
- Continue using existing font families and shared CSS token conventions.

- [ ] **Step 1: Record baseline UI coverage** by running the existing relevant component tests before visual edits; note any pre-existing failures without changing unrelated code.
- [ ] **Step 2: Update centralized CSS tokens** for warm/cool surfaces, green primary, red missing, lime found/claimed, muted pending/closed, focus rings, and shadows. Add no new fonts/dependencies.
- [ ] **Step 3: Restyle shell and Board/detail/claim/moderation** to match spacing, typography hierarchy, sidebar surface, report cards, status badges, image proportions, and action hierarchy while preserving role and privacy states.
- [ ] **Step 4: Restyle My Reports and all admin settings sections** to match the exports while keeping domains, review rules, requests, members, and storage-location controls present and functional.
- [ ] **Step 5: Restyle missing/found composer** while retaining storage location on found reports, required fields/date validation, safety callout, file constraints/compression, and the same submit payload.
- [ ] **Step 6: Run affected component tests** for App, My Reports, account settings, school settings, and lead modal; fix only regressions introduced by this visual pass.

### Task 6: Full verification and design comparison

**Files:**
- Test: `src/App.test.tsx`
- Test: `src/components/ReportFilterControls.test.tsx`
- Test: `src/components/MyReportsView.test.tsx`
- Test: all existing tests under `src/`
- No Supabase migration files expected.

**Interfaces:**
- No new production interfaces. This task verifies the prior task contracts and reports any unavoidable design mismatch.

- [ ] **Step 1: Run the full Vitest suite** with `npm run test`; expected: all tests pass, including pre-existing auth/lead/account/admin contracts.
- [ ] **Step 2: Run the production build** with `npm run build`; expected: TypeScript and Vite build exit successfully.
- [ ] **Step 3: Review the full diff and status**; verify no Supabase migrations, service contracts, auth, or RLS files changed and pre-existing untracked user assets remain untouched.
- [ ] **Step 4: Compare desktop and mobile layouts** against the provided PNG exports; inspect the collapsed/expanded rail, board and My Reports filters, mobile bottom sheet open/Apply/discard, composer, report detail, moderation, and admin screens at relevant breakpoints.
- [ ] **Step 5: Report verification accurately**: list tests/build actually run, visual checks done, any gaps, and explicitly note that no deployment/data/schema change occurred.

# FoundIt Figma Visual-Fidelity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make FoundIt's shell and Board composition closely match the supplied Figma exports while preserving all established product behavior and data boundaries.

**Architecture:** Keep the existing React/TypeScript shell and Board rendering in `src/App.tsx`, and consolidate the visual language in `src/styles.css`. Add only the Board title translations needed in `src/lib/i18n.ts`; make component tests pin the selected composition and critical existing behaviors. Do not introduce new routes, data access, or backend code.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS v4, HeroUI v3 / React Aria, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-05-foundit-figma-visual-fidelity-design.md`

## Global Constraints

- Use the sampled Figma values: canvas `#FEFDF7`, sidebar `#F0F4F7`, surface `#FFFFFF`, ink `#181818`, border `#DEDCD8`, Found `#1F6F5D`, Missing `#9F2B2C`, resolved/claimed `#7FE435`.
- Hide the promotional Board headline/lede and metrics/photo-tip row; use the compact Board composition specified in the approved design.
- Preserve Lato, Josefin Sans, and Noto Sans Thai; keep English and Thai available.
- Board defaults to Active; My Reports defaults to All and stays owner-only; non-public owner submissions remain a separate owner-only section.
- Keep existing routes, roles, admin settings, raw report statuses, categories including Valuables, filter semantics, and all data/privacy boundaries unchanged.
- Preserve the persisted desktop sidebar preference, Missing/Found shortcuts, mobile filter draft/apply/cancel/clear behavior, keyboard focus, reduced motion, and safe-area handling.
- Do not change auth, Supabase queries, schema, RLS, RPCs, or storage behavior. Do not merge or deploy.
- Commit implementation work on `feature/figma-ui-migration-plan`, push that branch using its existing GitHub credentials, and do not stage the two pre-existing untracked account/school design documents.

## Review Focus

- At 1440px, 1024px, and 390px, the detached sidebar or mobile pill must not overlap content, clip controls, or create horizontal overflow. Pin this with viewport screenshots in Task 4.
- Keyboard users must still find and operate the sidebar toggle, navigation, language control, notifications, report actions, and filters. Pin language/toggle semantics in Task 1; exercise keyboard focus in Task 4.
- The collapse preference must remain local, persisted, and reversible. Keep the existing `provides an expanded, keyboard accessible sidebar toggle and persists collapse state` test in Task 1.
- Filter changes must retain their established defaults and draft/apply/cancel/clear semantics, including owner-only non-public reports. Keep the existing Board filter and owner-only integration tests in Tasks 2 and 4.
- Lime must not make status text unreadable, and compact cards must not hide report details from the detail view. Pin the description/detail behavior in Task 3 and inspect contrast in Task 4.

## Files and responsibilities

- `src/styles.css`: palette tokens, desktop detached panel, collapsed rail, floating mobile navigation pill, shared component surfaces, and responsive rules.
- `src/App.tsx`: sidebar footer/language placement, brand mark and shell chrome, Board heading/filter/action composition, notification entry, and compact Board cards. Keep the current application architecture; do not split the large file as unrelated cleanup.
- `src/lib/i18n.ts`: localized concise Board title.
- `src/App.test.tsx`: shell and Board integration regression tests; update assertions that currently expect the removed promotional heading.
- `src/lib/i18n.test.ts`: localized title assertion.
- Visual evidence: save captures under `.superpowers/sdd/2026-12-05-foundit-figma-visual-fidelity/`; do not add screenshots to the application bundle.

---

### Task 1: Figma Palette and Detached Responsive Shell

**Files:**
- Modify: `src/styles.css`
- Modify: `src/App.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Preserve the existing `LanguageToggle({ language }: { language: 'en' | 'th' })` and the sidebar collapse state/storage behavior.
- Keep the current `aria-label="Main navigation"`, changing toggle labels, and `aria-expanded` state.

- [ ] **Step 1: Add the failing language-placement regression test**

Add `it('keeps the EN/Thai language group in the desktop sidebar and updates the selected locale')` in the existing `Board filters and sidebar interactions` suite. Assert the `Language` group is inside the `Main navigation` complementary landmark, then click `ไทย` and assert it has `aria-pressed="true"`.

- [ ] **Step 2: Run the focused test and confirm it fails**

Run: `pnpm exec vitest run src/App.test.tsx -t "keeps the EN/Thai language group in the desktop sidebar"`
Expected: FAIL because the language group currently lives only in the topbar.

- [ ] **Step 3: Replace conflicting visual tokens and detach the desktop panel**

In `src/styles.css`, define the palette tokens from the Global Constraints and replace legacy purple/coral/mint references with semantic Found/Missing/resolved tokens. Keep the desktop sidebar fixed, but give it 16–20px viewport insets, a 14–16px radius, quiet border/shadow, and a main-content offset that accounts for both gutters and the panel. Preserve the expanded/collapsed widths and persisted state.

- [ ] **Step 4: Update shell markup and responsive navigation**

In `src/App.tsx`, move the desktop language control into the sidebar footer, keep it reachable in the phone utility area, and replace the text monogram with a decorative suitcase-style mark beside the existing FoundIt name. In `src/styles.css`, make the phone navigation a floating pill inset from the viewport and safe areas; retain its existing route/count controls and accessible names.

- [ ] **Step 5: Run focused tests and compare the shell at all target widths**

Run: `pnpm exec vitest run src/App.test.tsx -t "language group|sidebar toggle"`
Expected: PASS, including the existing collapse persistence test. Inspect expanded/collapsed captures at 1440px and 1024px, then the floating navigation at 390px; the warm canvas must remain visible around the desktop panel and the panel must not cover content.

- [ ] **Step 6: Commit the shell task**

```bash
git add src/styles.css src/App.tsx src/App.test.tsx
git commit -m "style: match FoundIt detached Figma shell"
```

### Task 2: Compact Figma Board Header and Controls

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/lib/i18n.ts`
- Test: `src/App.test.tsx`
- Test: `src/lib/i18n.test.ts`

**Interfaces:**
- Use the existing `ReportFilterControls`, `onOpenComposer`, `setView`, and notification-to-Account action; do not add new filter state or routes.
- Add the translation key `Lost and found board` to the existing English/Thai dictionaries.

- [ ] **Step 1: Add failing Board-composition and title-translation tests**

Add `it('renders the concise Figma Board title and omits the old hero and metrics')` to `src/App.test.tsx`. Assert the new Board title is present; the old `Look for it` heading, promotional lede, total/found/missing metrics, photo-tip text, Board explainer, and legend are absent; report results remain visible. Add an `i18n.test.ts` assertion that the English value is `Lost and found board` and the Thai value is `บอร์ดรายงานสิ่งของ`.

- [ ] **Step 2: Run the focused tests and confirm the composition assertions fail**

Run: `pnpm exec vitest run src/App.test.tsx src/lib/i18n.test.ts -t "concise Figma Board title|Lost and found board"`
Expected: FAIL on the current hero/metrics and missing title translation.

- [ ] **Step 3: Implement the concise Board header and translated copy**

Update `BoardView` in `src/App.tsx` to remove the promotional eyebrow/headline/lede, three-metric/photo-tip strip, and Board section explainer/legend. Render the localized `Lost and found board` heading instead. Preserve `Report missing`, `Report found`, search, all five filter dimensions, Board status defaults, and the separately owner-scoped submissions section.

- [ ] **Step 4: Align the Board top chrome with the export**

For the Board view only, omit breadcrumbs, live/demo status, inert help, and the duplicate avatar from the topbar. Keep the signed-in Notifications button accessible and preserve its existing Account destination. Leave other views' working navigation and account surfaces intact.

- [ ] **Step 5: Run Board and translation tests**

Run: `pnpm exec vitest run src/App.test.tsx src/lib/i18n.test.ts`
Expected: PASS. Update old test waits that target `Look for it` to target the new Board title; all Board filter/default/privacy tests must continue to pass.

- [ ] **Step 6: Commit the Board composition task**

```bash
git add src/App.tsx src/lib/i18n.ts src/App.test.tsx src/lib/i18n.test.ts
git commit -m "style: match FoundIt Board composition to Figma"
```

### Task 3: Compact Report Cards Without Losing Detail

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Test: `src/App.test.tsx`

**Interfaces:**
- Keep `ReportCard({ report, onOpen, showStatus? })` and its existing keyboard activation; use the current detail flow for full report information.

- [ ] **Step 1: Add the failing compact-card/detail regression test**

Add `it('omits the description preview from compact Board cards but keeps it on report detail')`. Load one report with a unique description, assert its card still shows type, title, category, location, and date but not the description, activate the card, then assert the full description appears on report detail.

- [ ] **Step 2: Run the focused test and confirm it fails**

Run: `pnpm exec vitest run src/App.test.tsx -t "omits the description preview from compact Board cards"`
Expected: FAIL because `ReportCard` currently renders the description and arrow preview.

- [ ] **Step 3: Implement the compact Figma card hierarchy**

In `ReportCard` and `src/styles.css`, retain the photo area, explicit Found/Missing badge, title, category, date, and location; remove the Board description preview and trailing arrow. Keep lime treatment for only the already-supported claimed/returned states. Keep private photos private and do not change report detail markup or callbacks.

- [ ] **Step 4: Match the responsive grid and verify owner-only separation**

Set four columns at wide desktop sizes, reduce columns as the available card width requires, and stack to one column on phone sizes. Keep the current owner-only non-public section separate and preserve its `showStatus` label. Run the new detail test and the existing `shows only owned nonpublic submissions separately under Waiting and applies other filters` test.

- [ ] **Step 5: Run card and detail tests**

Run: `pnpm exec vitest run src/App.test.tsx -t "compact Board cards|owned nonpublic submissions"`
Expected: PASS; the description remains available after opening detail and private owner submissions remain separate.

- [ ] **Step 6: Commit the card task**

```bash
git add src/App.tsx src/styles.css src/App.test.tsx
git commit -m "style: compact FoundIt Board report cards"
```

### Task 4: Shared Surfaces, Responsive Acceptance, and Push

**Files:**
- Modify: `src/styles.css`
- Test: existing `src/App.test.tsx` and `src/components/*` suites; add no new service or backend tests.

**Interfaces:**
- Reuse the shared semantic tokens from Task 1. Keep component props, data owners, routes, and service calls unchanged.

- [ ] **Step 1: Apply the shared palette and surface finish**

Restyle detail panels, My Reports cards, moderation summaries/rows, account and school settings cards, composer, claim/lead dialogs, date chooser, mobile filter sheet, and toast surfaces using the approved neutral/semantic tokens. Preserve explicit text/icon status labels, visible focus styles, 24px minimum interactive targets, reduced-motion behavior, and safe-area padding. Use dark ink on the bright lime badge.

- [ ] **Step 2: Run focused existing component coverage**

Run: `pnpm exec vitest run src/App.test.tsx src/components/AccountSettingsView.test.tsx src/components/SchoolSettingsView.test.tsx`
Expected: PASS; role-gated settings, My Reports ownership, moderation, detail/lead/claim paths, mobile filter semantics, and language remain unchanged.

- [ ] **Step 3: Capture and compare visual acceptance screenshots**

Run the app locally and capture Board at 1440×900, 1024×1100, and 390×844, plus expanded/collapsed desktop shell, report detail, found/missing composer, moderation, and mobile filter sheet. Save captures under `.superpowers/sdd/2026-12-05-foundit-figma-visual-fidelity/`. Compare against the supplied desktop, collapsed, and phone exports. Confirm the detached gap, palette, Board order, card density, mobile pill, safe areas, and no horizontal overflow. With keyboard only, traverse the sidebar, language switch, notification control, report actions, and filters; confirm focus remains visible and unobscured. Record any unavailable signed-in/admin browser state and use its component tests instead of claiming it was visually inspected.

- [ ] **Step 4: Run complete verification and inspect the staged diff**

Run: `pnpm test && pnpm build && git diff --check`
Expected: all tests pass, TypeScript/Vite build succeeds, and diff check emits no errors. Review `git diff` and `git status`; stage only the implementation/spec/plan files and leave the two pre-existing untracked account/school design docs untouched.

- [ ] **Step 5: Commit and push the completed feature branch**

```bash
git add src/styles.css src/App.tsx src/lib/i18n.ts src/App.test.tsx src/lib/i18n.test.ts docs/superpowers/specs/2026-12-05-foundit-figma-visual-fidelity-design.md docs/superpowers/plans/2026-12-05-foundit-figma-visual-fidelity.md
git commit -m "style: align FoundIt interface with Figma exports"
git push origin feature/figma-ui-migration-plan
```

Expected: the feature branch push succeeds using the existing GitHub credentials. Do not merge or deploy.

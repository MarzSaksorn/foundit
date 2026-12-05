# FoundIt Figma UI Migration — Design Specification

## Intent

Bring the existing FoundIt web app into close visual and interaction alignment with the supplied Figma exports, across the desktop and mobile screens shown. Keep the product’s current report workflows and school access/privacy protections; the work is a presentation and interaction migration, not a backend or authorization redesign.

## Goals

- Apply a consistent design system across the board, report detail/claim flow, My Reports, moderation, admin settings, and report composer.
- Match the exports’ cooler sidebar, green/red/lime accents, Thai-friendly visual hierarchy, compact rounded cards, and responsive layouts using the existing font families.
- Provide user-controlled collapsible desktop navigation and the depicted missing/found shortcuts.
- Align Board and My Reports filter controls, including the mobile bottom-sheet interaction.
- Preserve all current roles, account/admin capabilities, report state, data ownership, private details, photos, and Supabase contracts.

## Non-goals

- Build a new “system report history” screen or navigation destination. The exports show a navigation label but not the destination, audience, or data scope; this is explicitly deferred.
- Change authentication, role assignment, school membership, database schema, status enum, RLS policies, RPC behavior, or Supabase service contracts.
- Rewrite existing report values, expose pending reports more broadly, or make private claim/lead details public.
- Remove or defer existing admin sections not pictured in the mockup.
- Add a new font family or make this a broad component-library migration.

## Confirmed decisions

- Refresh all depicted screens, while retaining existing functionality.
- Tune the existing Lato/Josefin Sans/Noto Sans Thai font stack; do not introduce a new display font.
- Keep every existing category selectable and add **Valuables**. Existing stored values remain unchanged and render/filter normally.
- UI status groups (no database changes):
  - **Active** = `approved`
  - **Waiting** = `pending`
  - **Closed** = `claimed`, `returned`, `rejected`, `archived`
- Board initially selects **Active** only. Explicit status selections show the chosen group only. **All** remains available as a deliberate choice; when selected, only reports already visible to that viewer under current Supabase/RLS behavior can appear. The viewer’s own non-public reports remain in a separate owner-only section; under a selected group, that section shows only reports in that group and obeys the Board’s other active filters. They never move into the main public results.
- My Reports initially selects **All statuses** and remains scoped to the signed-in user’s own reports. It receives the same type, category, location, time, and status filter dimensions as Board, plus search.
- The desktop sidebar has a user-controlled, persisted collapse/expand toggle. Default expanded. Board sub-items **Missing items** and **Found items** open Board and set the existing type filter. Selecting Board resets type to All without silently clearing other filters.
- Mobile filters are a draft until the user taps **Apply**. **Cancel** discards the draft; **Clear** resets the draft selections. Closing through Escape or the backdrop behaves like Cancel.
- Keep all existing admin sections/capabilities, even where absent from the export.
- Defer the system-history screen and its navigation item.

## Current architecture and protected contracts

- `src/App.tsx` owns the shell, `View` selection, report list/filter state, navigation actions, report composer lifecycle, and parent-owned data operations.
- `src/styles.css` owns theme tokens, component rules, breakpoints, and responsive navigation.
- `src/lib/reports.ts` defines `Report`, `ReportType`, `ReportStatus`, `ReportFilters`, categories, locations, and filtering utilities.
- `src/components/MyReportsView.tsx` receives owner-scoped reports and lead-count state via props; it must not be switched to the public Board feed.
- `src/lib/live-reports.ts` owns Supabase report, storage, claim, lead, and moderation operations. `NewReportInput` and existing query parameters remain stable.
- `src/lib/i18n.ts` supplies English/Thai strings.
- Existing tests under `src/` and SQL policy tests under `supabase/tests/` are regression contracts.

## Approaches considered

1. **Preserve-mode refresh across all exported screens — selected.** Update shared tokens and existing screen patterns in place, extracting small components only where useful. This keeps design consistency while preserving the working data and authorization boundaries.
2. **Board-first redesign.** Lower initial effort, but leaves exported details/moderation/admin screens inconsistent with the confirmed full-screen scope.
3. **Rebuild navigation and workflows.** More freedom but unnecessary and likely to disturb tested behavior, data contracts, and role gates.

Approach 1 best matches the user’s confirmed scope while minimizing risk to existing product behavior.

## Design and interaction outline

### Shared visual system

- Replace the warm page/sidebar bias with the exports’ cooler blue-grey navigation surface and light neutral content surfaces.
- Introduce centralized green primary, dark red missing-item, lime found/claimed, and muted closed/pending tokens. Keep status meaning distinguishable through labels/icons as well as color.
- Tune current font weights, sizes, line heights, and Thai heading hierarchy. Preserve readable body text, visible focus indication, reduced-motion behavior, and contrast.
- Align card corner radii, image proportions, overlay badges, spacing, and responsive grid count to the exports.
- Restyle shared buttons, chips, status labels, empty/loading/error states, and modal surfaces so the visual language is consistent.

### Navigation and responsive shell

- Add a desktop collapse toggle that is keyboard-operable, has a changing accessible label/state, and persists the preference locally in the browser; it must not require a profile/database migration.
- In collapsed mode, retain usable icon labels via accessible names and hover/focus tooltips. On narrow screens retain the existing floating bottom-nav pattern.
- Make Board a parent/group with Board (reset type to All), Missing items, and Found items (set type filter). Preserve current Moderation, My Reports, Account, and admin Settings role conditions.
- Retain all current admin settings sections: members/roles, approved domains, review rules, account requests, and storage locations.
- Do not display a nonfunctional system-history nav item.

### Board, cards, and filters

- Default Board status filter to Active (`approved`); add explicit All, Active, Waiting, and Closed presentation values. The persistence model remains the existing six raw statuses.
- Map presentation groups to raw statuses in one testable helper rather than scattering conditionals.
- Preserve existing Board visibility and separate owner-only non-public submissions behavior. Selecting Waiting must never bypass RLS or fetch/report another member’s pending data; it can only filter the data the current viewer is already permitted to receive.
- Keep type, category, location, and time filtering. Time options should preserve the current `all`/past-week/older semantics unless the exports/assets establish a different concrete option.
- Retain current category values and add Valuables. Build filter options from the configured categories plus distinct values present in the reports currently available to that viewer, so historical category values still render and filter without being reintroduced as new-report options.

### My Reports

- Retain the current signed-in owner-only dataset, including owned reports outside the public feed and all relevant statuses.
- Add category, location, time, and grouped status filters alongside existing type/search controls. Default status to All.
- Preserve the existing lead-count loading/error behavior, report order unless an explicit design change requires otherwise, lead inbox focus/navigation, and report creation callbacks.

### Report composer and claim flow

- Restyle missing/found forms to the exports, keeping the existing field and submission structure.
- Keep the found-only storage-location selector and responsible-person note, required title/category/location/date/description fields, future-date validation, and separate missing/found submit semantics.
- Keep public-description safety text, private-claim details flow, JPG/PNG-only input, 5 MB input limit, compression, private storage, photo preview/remove behavior, and upload rollback behavior.
- Add Valuables to selectable categories without removing any current choice or changing stored category values.

### Mobile filter sheet

Text sketch:

```text
┌──────────────────────────────┐
│        drag handle           │
│  ตัวเลือกการค้นหา       ✕   │
│                              │
│  Report type            ▾    │
│  Item type              ▾    │
│  Location               ▾    │
│  Time                   ▾    │
│  Status                 ▾    │
│                              │
│  Clear              Apply   │
└──────────────────────────────┘
```

- Use five single-select groups: report type, item/category type, location, time, status. Keep search outside the sheet unless the current mobile layout requires it for fit.
- Maintain separate draft/applied state. Apply commits all draft selections; Cancel/Escape/backdrop discards; Clear resets draft to the current view’s defaults (Board Active, My Reports All) and leaves the sheet open for confirmation.
- Lock background scrolling while open, provide focus containment/restoration and Escape handling, expose expanded/selected states to assistive technology, and respect reduced motion/safe-area insets.

## Accessibility, localization, and responsive behavior

- Preserve keyboard operability and visible focus across nav, filters, cards, modals, and dialogs.
- Use semantic buttons/labels and `aria-current`, `aria-expanded`, `aria-pressed`, or selected states as appropriate.
- Add English and Thai copy for all new controls, grouped status labels, and mobile-sheet actions. Keep document language behavior intact.
- Verify desktop wide and narrow, tablet, and phone layouts. Avoid horizontal overflow; maintain touch target sizing and safe-area spacing.

## Implementation/testing boundaries

- Likely source: `src/App.tsx`, `src/styles.css`, `src/lib/reports.ts`, `src/components/MyReportsView.tsx`, and `src/lib/i18n.ts`; add focused components under `src/components/` if the sheet/sidebar/filter logic would otherwise make `App.tsx` harder to maintain.
- Add regression tests for filter-group mapping, Board/My Reports defaults, old/new categories, owner-only data boundaries, sidebar toggle persistence, Board sub-item filter actions/reset, and mobile Apply/Cancel/Clear/focus behavior.
- Preserve existing auth, claim/lead, moderation, photo, and admin tests. No Supabase migration or RLS change is expected; if implementation appears to require one, stop and request a separate design/security review.
- Run relevant Vitest tests and `npm run build`; inspect the final diff and compare against supplied exports at desktop and mobile sizes. Report any mismatch that cannot be represented without backend/data changes.

## Builder-owned implementation details

- Exact color values, typography scale, and spacing should be sampled from the available exports; values in the current code should not be treated as authoritative Figma tokens.
- Persist sidebar collapse using a namespaced local-storage key with defensive read/write handling; use expanded mode if storage is unavailable or malformed.
- Keep time-filter options aligned with current semantics unless a concrete option set is legible in the source exports.
- Use sensible component extraction boundaries based on existing tests and style conventions; do not expand scope to an architectural rewrite.

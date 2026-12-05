# FoundIt Figma Visual-Fidelity Pass — Design Specification

## Intent

Bring FoundIt's live interface closer to the supplied Figma raster exports, with the detached sidebar, warm canvas, Figma palette, and compact Board composition as the most visible corrections. This is a presentation pass on top of the completed Figma migration, not a new product or data-flow redesign.

The user explicitly chose to hide the Board headline and metrics so the page can match the reference composition more literally. Keep existing behavior, routes, roles, and data/privacy boundaries intact.

## Goals

- Replace the edge-to-edge fixed desktop sidebar with the inset, rounded, detached panel shown in the desktop exports.
- Match the export's warm off-white canvas, pale blue-gray sidebar, white cards, dark typography, green Found accent, red Missing accent, and lime resolution accent.
- Recompose Board as a concise title, search/report actions, five filters, and compact report cards. Remove the promotional hero and metric/photo-tip row.
- Match the Figma card density and content hierarchy without losing the report details available on the detail screen.
- Carry shared surfaces, semantic colors, focus states, and rounded-card styling consistently through detail, My Reports, moderation, settings, composer, dialogs, and toasts.
- Keep the persisted desktop collapse control, desktop language access, and a floating mobile navigation pill while preserving the existing route and role behavior.

## Non-goals

- No authentication, database, RLS, Supabase contract, route, or report-state redesign.
- No changes to who can see or manage reports, claims, leads, account data, or school settings.
- No new system-history page or history navigation item; the approved migration spec still defers it.
- No new font family and no broad component-library rewrite.
- No deletion of report descriptions or other stored content. Compact Board cards omit the description preview only; the full description stays on report detail.

## Confirmed decisions

- Use the Figma-faithful composition rather than retaining the current Board hero and metrics. This follows the user's choice on 2026-12-05.
- Keep the existing English/Thai behavior and current Lato, Josefin Sans, and Noto Sans Thai font families.
- Preserve the approved design and behavior contracts in `2026-12-05-foundit-figma-ui-migration-design.md`, including Active as Board's default, All as My Reports' default, owner-only My Reports, the separate owner-only section for non-public submissions, raw status values, role-gated admin surfaces, persisted desktop collapse, Board shortcuts, and mobile draft/apply/cancel/clear filters.
- No code has been changed for this follow-up yet. The visual proposal below needs user approval before implementation planning begins.

## Visual reference and sampled colors

The main desktop source is `/home/ubuntu/upload/Desktop@3x.webp`; the collapsed state is `/home/ubuntu/upload/HomepageSidebarOff@3x.webp`; phone references are `/home/ubuntu/upload/iPhone17Pro@3x.webp` and `/home/ubuntu/upload/iPhone17Pro-1@3x.png`. The representative values below were sampled from flat areas in the desktop WebP. Raster export compression and anti-aliasing create nearby shades, so use these as design tokens rather than treating every edge pixel as a distinct color.

| Role | Starting token | Figma reference |
|---|---:|---|
| Main canvas | `#FEFDF7` | Warm off-white |
| Detached sidebar | `#F0F4F7` | Pale blue-gray |
| Cards and controls | `#FFFFFF` | White |
| Primary ink | `#181818` | Near-black |
| Borders | `#DEDCD8` | Quiet neutral |
| Found / primary action | `#1F6F5D` | Deep green |
| Missing action | `#9F2B2C` | Deep red |
| Resolved/claimed indicator | `#7FE435` | Bright lime |

Use dark, legible text on the lime status surface rather than copying low-contrast white-on-lime lettering. Keep each status label and icon explicit so meaning never depends on color alone. Tune focus outlines and hover states to the green family while preserving visible keyboard focus.

## Design and interaction outline

### Shared shell and detached navigation

- On desktop, keep the sidebar fixed while content scrolls, but inset it from the viewport edges. Start around 16–20 CSS pixels of outer gutter, a 14–16 pixel corner radius, a subtle border/shadow, and an expanded width near 280 pixels. These are implementation starting points; tune them against the export at the app's CSS viewport size.
- Leave a visible warm canvas gap between the detached panel and main content. Offset the main content by the panel width, gutters, and a comfortable content gap so no view sits beneath the sidebar.
- Apply the same detached treatment when collapsed. Preserve the user's persisted expanded/collapsed preference and keyboard-operable toggle. Do not let visual changes alter its local-storage key or behavior.
- On phone widths, replace the desktop panel with a floating pale blue-gray bottom-navigation pill inset from the left, right, and bottom safe areas. Keep current available routes and their role gates; use accessible names for icon-only controls and retain existing count indicators.
- Match the Figma's sidebar hierarchy: brand lockup, workspace navigation, admin entry where permitted, and language/account controls in the footer. Remove the decorative “Small leads add up” sidebar note from the Board shell because it is absent from the reference.
- Move the desktop language switch into the sidebar footer. Keep the language control reachable on mobile without adding a new route or requiring sign-in; retain its current top utility placement on phone widths unless an equally direct existing control is available.
- Use a black rounded-square suitcase-style mark beside the existing FoundIt name, following the supplied lockup. Keep collapse control, account menu, notifications, and admin destinations functional.

### Board composition

- Replace the current promotional eyebrow/headline/lede with one concise localized Board title styled like the large Figma heading. Place the notification bell at the upper right with the reference's compact outlined-square treatment.
- Hide the current three-metric row and photo-tip callout, as the user requested. Remove the Board-only breadcrumb/demo-status/help/avatar chrome from this composition; retain the notification action and account access in the shell.
- Put the search field and existing Report missing / Report found actions on a shared row, with the buttons using the Figma red and green semantics. Keep action labels clear in both languages.
- Place all five existing filter dimensions on the next row at wide desktop sizes: report type, item/category, location, time, and status. Preserve the existing filters' values, defaults, and mobile draft/apply/cancel/clear behavior. Do not hide a filter selection merely to imitate a static mockup.
- Remove the Board section explainer and color legend so the cards follow the filter row as in the reference. Preserve status filtering and visible report-count badges wherever they already appear in navigation; do not add or remove records to change apparent density.
- Use a four-column card grid at wide desktop sizes, reducing columns as available width requires and using a single column on phone sizes. Avoid horizontal overflow at tablet and mobile widths.

### Compact Board cards

- Match the export's card hierarchy: report image with a Found/Missing badge; item title and category; then location and date. Use a lime badge only for the corresponding returned/claimed states already represented by report status.
- Remove the card description preview and trailing arrow from Board cards to preserve the reference's compact card shape. Keep the full title, description, metadata, privacy guidance, and relevant claim/lead actions on report detail; keep My Reports' and moderation's existing data surfaces intact.
- Keep private photos private. The card treatment must not add a public image URL or change signed-download/storage behavior.
- Retain meaningful image alt text, keyboard activation, focus indication, status labels, and touch targets.

### Other screens and shared surfaces

- Carry the palette, detached shell, neutral white surfaces, borders, card radii, button treatments, and semantic status accents through existing report detail, My Reports, moderation, account/school settings, report composer, claim/lead dialogs, date chooser, mobile filter sheet, and toasts.
- Keep each screen's current content and actions unless a shared shell element is explicitly called out above. Do not hide moderation/admin capabilities merely because they do not appear in the Board screenshot.
- Preserve the current light theme. Use green/red/lime according to the Figma's meaning; remove residual purple/coral color cues from shared active, focus, primary-action, and status states where they conflict with the reference.

## Protected contracts

- Board defaults to Active. Missing/Found shortcuts filter Board; selecting Board resets only the type filter to All. Preserve other active filters.
- My Reports defaults to All and uses only the signed-in user's reports. Board owner-only non-public submissions remain a separate section and never enter public results.
- Keep raw database statuses and the existing status enum. Keep role checks for moderation and school settings.
- Keep all current categories, including Valuables, and preserve English/Thai translations.
- Preserve private lead/claim details, photo upload/compression/storage, notification access, auth/session handling, and account flows. Do not change backend queries, schemas, RLS policies, or API calls.
- Preserve keyboard and screen-reader access, safe-area insets, mobile filter draft semantics, and reduced-motion support.

## Acceptance criteria

- Expanded and collapsed desktop screenshots show a visibly detached, rounded sidebar with warm page gutters on all sides. The Board no longer shows the former “Look for it / Leave a lead” hero or the metrics/photo-tip row.
- Board's first screen follows the target order: concise title and notification control; search plus report actions; five filters; compact result cards. It uses the sampled semantic palette and has a four-column grid at a wide desktop viewport.
- At tablet widths the panel and content remain balanced without overlap. At 390px phone width the bottom nav reads as a floating pill, cards stack to one column, filters remain usable, and no horizontal scroll appears.
- Non-Board screens keep their product content and role-gated actions while using the refreshed shared shell and palette.
- English and Thai language controls remain reachable. Sidebar collapse persistence, Board defaults/shortcuts, My Reports ownership, private sections, notification/account flows, and mobile filter controls continue to work.
- Existing automated tests pass; build succeeds; screenshots are compared at wide desktop, 1024px/tablet, and phone widths against the supplied exports. No merge or deployment occurs without separate authorization.

## Approaches considered

1. **Figma-faithful composition, selected.** Rebuild the shell and Board visual hierarchy around the supplied exports, remove the selected Board hero/metrics, and keep product behavior/data intact. This is the closest match while preserving the application.
2. **Palette and sidebar only.** Keep the current hero and metrics. This would retain the main visual mismatch the user explicitly asked to remove.
3. **Literal screenshot-only rebuild.** Recreate the export's example records and other visual content directly. Rejected because it would replace real FoundIt state or risk data/privacy boundaries.

## Implementation/testing boundaries

- Likely code scope: `src/App.tsx`, `src/styles.css`, plus focused tests if the Board presentation has behavior implications. Avoid backend and schema files.
- Inspect existing Figma refresh overrides before styling; consolidate or supersede conflicting tokens rather than stacking another set of contradictory overrides.
- Compare against the approved Figma exports at desktop, tablet, and mobile breakpoints. Preserve current branch `feature/figma-ui-migration-plan`, push the feature commit after implementation, and do not merge or deploy.

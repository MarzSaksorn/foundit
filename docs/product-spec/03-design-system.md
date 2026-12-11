# FoundIt — Visual Design System

**Source boundary:** The user-provided desktop and phone screenshots only.  
**Status:** Initial implementation-ready design direction; exact assets, typeface, and unresolved interaction states still need confirmation.

> Colors below are estimates sampled from the provided references, not recovered Figma tokens. Behavior not shown in the screenshots is labeled **Proposed**. This document does not use an existing application’s CSS, assets, or component library as a source.

## 1. Design intent

The screens present a calm school utility rather than a promotional landing page. The board gives item photos the largest visual weight; report type and location are easy to scan; workflow state stays visible but secondary. A near-white canvas and pale blue-gray navigation keep the interface quiet, while green and red actions distinguish found and missing reports.

**Application platform:** Build the interface in React and use Supabase for authentication and product data; see the separate architecture proposal for technical details.

### Principles

1. **Lead with the item.** Card imagery should be the largest card region. Keep the full object visible where possible.
2. **Make report type explicit.** Pair green/red color cues with translated text and, where useful, an icon.
3. **Keep search close to action.** Board search is prominent; desktop exposes filters near it, while phone uses a compact filter entry point.
4. **Use quiet containers.** Cards and fields rely on thin neutral borders, white surfaces, restrained radii, and soft shadows rather than heavy decoration.
5. **Keep staff tools in the same visual language.** Moderation and settings should look like parts of the same product without copying public-board density.
6. **Treat mobile as a first-class layout.** Use one-column cards, a floating navigation pill, and a tall scrollable filter surface.
7. **Accessibility wins when the screenshot is ambiguous.** Never use a color-only state or sacrifice readable contrast to reproduce a badge color exactly.

## 2. Screenshot-derived color tokens

The palette values below are rounded estimates from the supplied images. Re-check them against original design files before treating them as final brand values.

| Token | Estimate | Use | Evidence / accessibility note |
|---|---|---|---|
| `canvas` | `#FEFDF7` | Main page background | Warm off-white sampled as a dominant desktop and mobile canvas. |
| `surface` | `#FFFFFF` | Cards, fields, menus, dialogs | White report cards and input surfaces. |
| `navigation` | `#F0F4F7` | Desktop rail and phone floating bar | Pale blue-gray navigation surface. |
| `ink` | `#171817` | Headings, primary text, icons | Near-black sampled from the reference. |
| `text-secondary` | `#636768` | Secondary copy, labels, hints | Suggested readable neutral; reference gray varies. `#636768` on `#FEFDF7` is about 5.61:1. |
| `border` | `#DEDCD9` | Inputs, card edges, separators | Low-emphasis neutral border estimated from the reference. |
| `found` | `#246D5B` | Found-item labels and primary action | Deep green sampled from the desktop image; white text is about 6.15:1. |
| `missing` | `#9F2B2C` | Missing-item labels and destructive/negative action | Red sampled from the desktop image; white text is about 7.35:1. |
| `resolved-bright` | `#9DE46B` | Secondary “found/claimed” outcome badge fill | Bright green is visible in phone cards. Use dark foreground `#171817`; white on this fill is only about 1.53:1 and fails contrast. |
| `neutral-badge` | `#EEF0F2` | Category badge, neutral/archived badge fill | Light neutral surface; use `ink` or `text-secondary` for the label. |
| `focus` | `#155EEF` | Keyboard focus ring | Proposed, not visible in the screenshots; verify contrast against all surfaces. |
| `danger-surface` | `#F7E9E8` | Error/rejected context | Proposed light tint derived from the red semantic. Pair with `missing` or darker text. |
| `success-surface` | `#EAF3EE` | Success confirmation | Proposed light tint derived from found green. Pair with `found` or darker text. |

### Semantic usage

- `found` means “found-item report,” not “success” in every context.
- `missing` means “missing-item report,” not a destructive delete action. Use a separate neutral/danger button hierarchy for destructive operations.
- `resolved-bright` may indicate a returned/claimed outcome only when text and/or an icon identifies that outcome. Its dark foreground is mandatory for readable contrast.
- Rejected, expired, or archived states use a neutral background plus readable dark text and explicit wording, not low-contrast gray text.
- Focus, error, selected, disabled, and success states need more than a color change: use outline, text, icon, or shape changes.

## 3. Typography

The screenshots show a bold Thai heading, compact readable control labels, and clear card titles, but do not identify the font files.

**Proposed type stack:** `Noto Sans Thai`, a compatible system sans-serif fallback, then `sans-serif`. Use a Thai-capable font across both locales to avoid mixed baselines and missing glyphs. Confirm font licensing and rendering on supported devices before release.

| Role | Desktop range | Phone range | Weight / line height |
|---|---:|---:|---|
| Page title | 38–48 px | 30–36 px | 700; 1.15–1.25 |
| Section title | 22–28 px | 20–24 px | 600–700; 1.25 |
| Card item title | 16–19 px | 16–18 px | 600; 1.3 |
| Body / form label | 14–16 px | 14–16 px | 400–500; 1.45–1.6 |
| Metadata / category | 12–14 px | 12–14 px | 400–500; 1.35 |
| Button / filter control | 14–16 px | 14–16 px | 500–600; 1.2 |

All sizes are design targets, not exact pixel measurements from the exported images. Do not shrink Thai text to fit a fixed-width button; wrap or expand the control instead.

## 4. Spacing, shape, and elevation

Use an 8px rhythm with 4px subdivisions. Suggested spacing tokens: `4, 8, 12, 16, 24, 32, 40, 48, 64` CSS px.

| Token | Recommended value | Use |
|---|---:|---|
| `radius-control` | 10–12 px | Search, dropdowns, buttons, small tags |
| `radius-card` | 14–16 px | Report cards and panels |
| `radius-dialog` | 16–20 px | Desktop dialogs |
| `radius-pill` | 999 px | Floating mobile navigation and compact status pills |
| `shadow-card` | `0 2px 8px rgba(20, 28, 24, .08)` | Report cards, restrained lift |
| `shadow-overlay` | `0 14px 40px rgba(20, 28, 24, .18)` | Dialogs and elevated menus |
| `border-width` | 1 px | Cards, fields, separators |

Keep cards distinct from the canvas with a border plus a subtle shadow. Avoid heavy drop shadows, gradients, glass effects, or decorative patterns that do not appear in the references.

## 5. Layout and responsive rules

The screenshots establish desktop and phone compositions but do not show intermediate tablet behavior. Breakpoints below are **proposed starting points**, to be validated with Thai labels and real school content.

| Range | Layout proposal | Reference relationship |
|---|---|---|
| `320–639px` | One-column board; full-width search with filter icon; floating bottom pill; full-height filter sheet; composer uses full-screen or near-full-screen dialog. | Matches the supplied phone board and filter surface. |
| `640–1023px` | Compact/collapsible sidebar or phone-style bottom navigation based on available content width; two-column card grid where each card remains legible. | Intermediate behavior is not shown; confirm in prototype testing. |
| `1024px+` | Expanded/collapsible left navigation, header actions, prominent search/actions, inline filters, three/four-column card grid depending on content width. | Matches desktop board and settings screens. |

### Board grid

- Use CSS Grid with `repeat(auto-fit, minmax(min(100%, 240px), 1fr))` or an equivalent responsive rule.
- Target four cards at wide desktop widths, two at tablet widths, and one at phone widths.
- Keep a 16–20px desktop gap and a 12–16px phone gap as initial values.
- Constrain the content width for readability; let the canvas remain open and uncluttered.
- Preserve a consistent card height where practical, but allow titles and metadata to wrap. Avoid fixed-height text clipping.

### Desktop navigation

- Expanded rail target width: approximately 240–300 CSS px; collapsed rail approximately 64–80 CSS px. These are implementation recommendations based on the visual proportions, not exact export measurements.
- Support both an expanded sidebar and a sidebar-hidden/collapsed Board state as shown by two supplied desktop references.
- Keep language/account controls in the lower rail or account area where space permits.

### Phone navigation

- Use a rounded floating pill with four destinations represented in the reference: Board, Moderation, History, and Account/Profile.
- Use `position: fixed` with `env(safe-area-inset-bottom)` padding; add equivalent page bottom padding so the last report card is not covered.
- Show a clear active indicator above or around the selected icon. Add accessible names even if visible labels are omitted to match the image.
- Use at least 44×44 CSS px target areas; the visible glyph may be smaller.

### Filter surface and dialogs

- Desktop filters use anchored controls with clear selected values and a checkmark in menus.
- Phone filters use a scrollable sheet with a heading, close button, five independently expandable groups, and visible selected values. The provided capture shows all groups expanded; whether the default state should be all open is an open interaction decision.
- The reference has no visible Apply/Reset footer. Recommended behavior is immediate apply and a visible way to clear each active filter; if usability testing favors staged choices, add a fixed footer with Apply and Clear All.
- Trap focus while a modal is open, return focus to its opener on close, support Escape, and make background content inert.
- The phone filter sheet should not be cut off by safe areas or browser chrome.

## 6. Component specifications

### Report card

Structure: image area; report type chip over image; optional secondary state chip; item title and category; bottom row with location icon/text and localized date.

- Use a neutral image well and `object-fit: contain` to avoid cropping identifying parts of the item. If image cropping is chosen for a specific asset, the owner must be able to inspect the full image in details.
- Use a consistent image box ratio (initial target around 2.2:1) across cards. Provide a meaningful fallback when no photo exists.
- Place the report type chip at the image’s upper-left; reserve the upper-right for a secondary state only when needed.
- Keep category as a neutral chip; do not use the type color for every card element.
- Keep report type (`missing` / `found`), report workflow status, close reason, and claim status distinct in data and presentation. Use **Closed** as the generic report-status label; show **Returned** only when an explicit return reason is recorded. A pending claim is labeled **Return request pending** and does not change the report-status badge.
- If the whole card opens detail, make it one semantic link/button and avoid nesting separate interactive controls inside it.
- Give card images concise alt text such as “Black leather wallet, open,” when content makes that description available. If the image is decorative/redundant with an adjacent title, use a suitable empty alt.

### Search and filters

- Search field includes a visible magnifying-glass icon, localized placeholder, accessible label, keyboard clear action, and visible focus state.
- The desktop filter control uses a native/accessible popover/select pattern, not a custom click-only menu.
- The phone filter trigger uses a filter icon and accessible label such as “Filter reports”; expose active filter count or selected-state text.
- Menu options show a persistent checkmark for selected state and remain keyboard navigable.

### Report composer

- Modal title identifies “Report found item” or “Report missing item.”
- Labels sit above controls and stay visible during entry; placeholder text does not replace the label.
- Use a deliberate, consistent field order matching the form’s task: item name/category; relevant event location/date; description; optional image; submit.
- Mark optional image as optional in words, not only via dashed styling.
- Submit button uses found green for a found report and missing red for a missing report; provide progress/disabled state and success/error feedback.
- At narrow widths, stack fields and actions, provide vertical scrolling, and keep the primary submit action reachable.

### Moderation card

- Preserve report-card information while adding explicit approve and reject controls.
- Use explicit visible button labels and matching accessible names: **Approve report** and **Reject report**. Buttons need distinct semantics and visible focus states; do not rely on a lone icon or color.
- Show a confirmation step before applying rejection, identify the report in the confirmation, and announce clear success or error feedback that identifies the report and outcome through a semantic live region. Do not require a rejection reason unless school policy decides otherwise.
- Do not use a lone green check or red X as the only explanation for the action.

### Settings controls

- Keep member and location forms aligned to a readable max-width rather than stretching to the full canvas.
- Use text labels for every input; group destructive location actions separately from save/add.
- Show saved/error status in the same panel and preserve entered values on failure.

### Toasts and status feedback

- Use brief text messages at a predictable location. Success, error, and informational updates need a semantic live region and must not rely on color alone.
- Avoid placing a toast over the floating phone navigation, modal submit action, or card metadata.
- Long Thai translations should wrap without clipping and remain dismissible if persistent.

## 7. Iconography and imagery

- Use one coherent set of simple line icons for search, filter, location, notification, board, moderation, history, account, menu, check, and close.
- Keep icon stroke weight and visual size consistent. Icons should support labels, not replace them where action meaning is ambiguous.
- Report photos are user-generated content. Validate file type/size, remove unnecessary EXIF location metadata, and provide a privacy notice before upload.
- Use neutral placeholders rather than stock imagery when no report photo is provided. The photo should represent the reported item, not decoration.

## 8. Accessibility requirements

- Target WCAG 2.2 AA.
- Normal text contrast minimum: 4.5:1; large text: 3:1. Focus indicators and important non-text controls need applicable 3:1 contrast.
- The sampled green and red with white foreground estimate approximately 6.15:1 and 7.35:1 respectively. The sampled bright lime with white is approximately 1.53:1; use dark text (`#171817`) on that badge or darken the badge. Re-test final colors after implementation.
- Do not use the pale neutral sample `#B5BAB8` for text on white (approximately 1.97:1); reserve it for non-text borders or disabled decoration with additional cues.
- Provide visible focus, logical tab order, semantic headings/landmarks, keyboard-operable popovers and dialogs, live status announcements, and descriptive names for all icon-only controls.
- Use programmatic labels for report type and state; do not rely on green/red/gray alone.
- Preferred touch target: 44×44 CSS px. Keep essential targets at least 24×24 CSS px.
- Respect `prefers-reduced-motion`; avoid necessary motion for understanding state.
- Support browser zoom to 200% and reflow without horizontal scrolling at 320 CSS px.

## 9. Localization rules

- Thai is the visual reference language; English is shown in the language control. Do not infer which language must be the default for all users.
- Use translation keys for every visible string, including empty/error states, tooltips, notification text, and status history.
- Do not hard-code Thai month strings into database records. Persist a date/time value and format it at the boundary using locale and school time zone.
- Thai date output should support the Buddhist Era presentation shown in the screenshot; English should use Gregorian year. A member should be able to change language without losing unsaved form or filter values.
- Test long English translations and Thai font metrics for wrapping, button width, and vertical rhythm.

## 10. Component state inventory

| Component | Required states |
|---|---|
| Board | Loading, populated, empty, no search matches, failed load, permission denied |
| Report card | Photo, no photo, pending, active/searching, returned/closed, unavailable image |
| Search | Idle, typing, active query, clear, no results, server error |
| Filter group | Collapsed, expanded, unselected, selected, disabled/unavailable option |
| Composer | Pristine, validation error, uploading, submitting, success, retryable failure |
| Moderation action | Available, in progress, completed, permission denied, conflict/already reviewed |
| Claim | Draft, submitting, pending review, approved, declined, cancelled, returned |
| Admin form | Pristine, invalid, saving, saved, server error, unauthorized |
| Notification | Unread, read, opening, destination unavailable |

## 11. Open design questions

1. Should the mobile filter surface open with all groups expanded as the capture shows, or restore the user’s previous accordion state?
2. Should filter changes apply immediately or wait for an Apply button?
3. Does the sidebar-hidden desktop screenshot represent a user preference, an unauthenticated layout, or a separate context?
4. Should reporter identity appear to all school members or only teachers and the report owner?
5. Which exact badge text and state color correspond to “claimed,” “returned,” “found,” “rejected,” and “closed”?
6. What exact font file and brand mark should replace the screenshot approximations?

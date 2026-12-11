# FoundIt — Reference-Driven Product Requirements Document

**Status:** Complete draft for product, design, and engineering review  
**Evidence boundary:** The attached desktop and phone reference images only  
**Required platform:** React client and Supabase backend  
**Language of this document:** English. The interface shown in the references is primarily Thai, with Thai/English language controls.

> **Independence statement:** This specification was derived from the supplied images and the explicit React/Supabase constraint. It does not use an existing application, codebase, database, prior product plan, or implementation as a design source. Requirements grounded in visible content are labeled **Observed**. Choices the images cannot establish are labeled **Proposed** or **Open**.

## 1. Executive summary

FoundIt is a school-centered lost-and-found service. Members browse a shared board of missing and found item reports, search and filter the board, publish a report with an optional photo, inspect report details and status history, and submit a private claim when they believe an item is theirs. Teachers review submissions. School administrators manage member access and the places where items can be found or handed in.

The central product loop is:

**Report an item → make the report easy to discover → review a private claim → confirm a return → close the record.**

The supplied designs establish the core experience: a desktop board with a sidebar and four-column report grid, a phone board with one-column cards and a floating four-icon bottom bar, a mobile filter sheet, two report-composer dialogs, report/claim detail, personal reports, moderation, and school settings. The product should preserve this recognizable structure while remaining responsive, bilingual, accessible, and secure.

The implementation must use **React** for the interface and **Supabase** for persistence and server-side identity/access control. React with TypeScript and Supabase Auth, Postgres, and Storage is the recommended starting architecture; these are product recommendations, not observations from the screenshots.

## 2. Problem and opportunity

### Problem statement

School members need a reliable way to report and find lost property. A report that is scattered across informal channels can be hard to search, difficult for teachers to review, and hard to connect to a verified owner. Members also need a low-friction way to submit a useful report without exposing sensitive claim evidence publicly.

### Product opportunity

A school-scoped board can put missing and found reports in one searchable place. Photos, item categories, locations, and dates help members recognize relevant items. A moderated report lifecycle and private claim request can support a more accountable handoff than an unstructured public post.

### User problem to validate

The images demonstrate a product concept, not measured user research. The following hypotheses need validation during a school pilot:

1. Members can recognize relevant reports faster when cards show an image, report type, category, place, and date together.
2. Search and five compact filter dimensions reduce the time needed to narrow a crowded board.
3. Teacher review improves trust without creating an unacceptable delay before a report appears.
4. A private claim form gives staff enough information to verify ownership without revealing proof on the public board.
5. A mobile-first one-column board and bottom navigation fit the context in which students and staff use the service.

## 3. Product goals

1. Let a member create a useful missing- or found-item report on desktop or phone.
2. Make reports discoverable by text, report type, item category, location, date range, and lifecycle status.
3. Give members a clear path from a report to a private ownership claim.
4. Give authorized teachers a focused queue for approving or rejecting reports and a record of those decisions.
5. Give school administrators the minimum controls shown in the references: member access and school locations.
6. Keep school data scoped, claim evidence private, and photo access controlled.
7. Support Thai and English without changing the information architecture.
8. Match the visual language of the supplied references: warm near-white canvas, pale blue-gray navigation, green found/primary actions, red missing actions, photo-led white cards, restrained borders, and a floating phone navigation bar.

## 4. Non-goals and anti-goals

### Non-goals for the initial product

- Public, cross-school search or a global lost-property marketplace.
- Direct messaging, social feeds, public comments, or public contact details.
- Automated image recognition, AI matching, face recognition, or predictive item matching.
- Maps, live GPS tracking, payment, delivery, or courier workflows.
- Push notifications, SMS, or email campaigns as a launch dependency. The bell in the references supports in-app notifications; other channels are future choices.
- A complex school analytics suite or inventory-management system.
- Native iOS/Android clients. The first product is a responsive React web application.

### Anti-goals

- Do not make the interface depend on color alone to distinguish missing, found, pending, or returned states.
- Do not expose claimant proof, private notes, or member-only photos through public URLs.
- Do not require a photo to submit a report; both composer references mark image upload optional.
- Do not add unrelated functions merely because they are common in other products.
- Do not let school administrators or members bypass the same authorization rules used by the database.

## 5. Users and roles

Role labels below translate the actors implied by the images into a proposed authorization model. The exact account provisioning flow is not shown.

| Role | Job to be done | Initial permissions |
|---|---|---|
| **School member** (student or staff) | Browse, search, filter, report a missing/found item, review their own reports, and request an item return. | Read reports in their school; create reports; read their own reports and claims; submit and track their own claim requests; receive their own in-app notifications. |
| **Teacher / moderator** | Review new reports and help verify or complete a return. | Member permissions plus view the school moderation queue, approve/reject reports, record a decision reason, and update an item’s resolution state. Claim adjudication is proposed and must be confirmed by a pilot school. |
| **School administrator** | Set up the school’s users and locations and assign authorized staff. | Moderator permissions plus manage school membership/access and maintain storage or hand-in locations. |
| **Platform operator** | Operate the service across tenants. | Operational support only through a separately audited, least-privilege process; no default access to claim evidence. This role is a technical proposal, not depicted in the screens. |

### Access boundary

**Proposed security default:** require a verified school membership to read that school’s board. This is the safest interpretation of the school-specific navigation and administrator settings. Whether unauthenticated visitors can see any reports is an open product decision and must be resolved before launch.

## 6. Product experience and screen requirements

### 6.1 Lost-and-found board

**Observed in the references:** a large Thai board heading; notification bell; search field; green found-item and red missing-item actions; five filters; photo-led cards; and a visible four-column desktop grid. The phone reference uses a search field and a filter icon, one card per row, and a floating bottom navigation bar.

**Required behavior:**

- Show a member only reports permitted by their school membership and current state.
- Offer the primary actions **Report found item** and **Report missing item**.
- Display report type as text in a colored chip, not color alone.
- Show a report photo when available; otherwise use a neutral image placeholder.
- Display item title, category, location, date, and a secondary lifecycle badge when applicable.
- Make each report open a dedicated detail view.
- Provide clear loading, empty, no-results, permission, and recoverable-error states.
- Keep the page usable when the sidebar is hidden or collapsed.

### 6.2 Search and filtering

The supplied mobile sheet shows five filter groups: report type, item type, location, time, and status. It shows a close control, expandable groups, selected rows with checkmarks, and scrollable content.

- Search by item title and report description. **Proposed:** use a short debounce and preserve search/filter state in the page URL so a result set can be refreshed or shared within the school.
- Report type: all, missing, found.
- Item type: all, clothing, electronics, valuables, other. The school may later configure categories; the screenshots do not show category administration.
- Location: all locations, named school locations, other.
- Time: all time, yesterday, last 3 days, last week, older.
- Status: all, searching/active, pending review, closed. The precise mapping from “searching” to lifecycle state needs confirmation.
- On desktop, expose filters as compact controls beside or below search.
- On mobile, expose the same filters in a full-height or near-full-height sheet. Keep the report board visibly contextualized behind it, allow vertical scrolling, preserve selected values, and provide an accessible close control.
- **Proposed default:** selecting an option applies it immediately and refreshes the results while the sheet remains open. The reference has no Apply/Reset footer; this choice should be tested before implementation.

### 6.3 Report card and report details

- The card image is the primary visual anchor.
- The card must expose its report type, item title, category, location, date, and any relevant resolved/claimed state.
- The detail view must show the full image, item title, category, description, event date, location, reporter identity appropriate to school policy, and status history.
- A **Request return / claim item** action opens a private form. The references show a free-text field for details that help verify ownership and a submit action.
- Claim details must never appear on the public card or general report detail.
- The reporter’s name/class is visible in one detail reference. **Open:** decide whether all members see reporter identity, or only teachers and the reporter.

### 6.4 Report creation

The two desktop dialog references show separate missing and found forms. Both include item name, category, event date, description, optional image, and a submit action. Their location fields differ by report type.

- Missing report: title, item category, place lost, date lost, description, optional photo.
- Found report: title, item category, place found, date found, description, hand-in/storage place (optional; may be left blank), and optional photo. The hand-in/storage place is not required to submit.
- Keep report type (`missing` / `found`), report workflow status, close reason, and claim state as separate concepts. A claim's state must not replace the report's status. Use **Closed** as the generic report status; use **Returned** only when the recorded close reason explicitly says the item was returned.
- Show the selected report type in the dialog heading and use the same green/red semantic action colors as the board.
- Validate required fields, trim whitespace, prevent future event dates unless a documented exception is allowed, and preserve entered data when a recoverable network/upload error occurs.
- Show an upload preview and a clear remove/replace action.
- Do not publish the report until required data and media upload (when supplied) succeed.
- Make the date field locale-aware. The Thai reference displays Thai month abbreviations and Buddhist Era year; English locale should display Gregorian date. Persist dates as unambiguous timestamps/dates, never as localized strings.

### 6.5 My reports

The supplied page shows a dedicated “My reports” section with search/filter controls and the same report-card language as the main board.

- Show the current member’s reports only.
- Let a member open each report and see its status and history.
- Distinguish pending, published/searching, and closed outcomes.
- Provide an edit path only when permitted by report state; the initial images do not establish editing. **Proposed MVP rule:** allow edits before review, then require a moderator change request or a new report after publication.
- Preserve the same search/filter pattern as the board, scoped to the current member.

### 6.6 Moderation

The moderation reference shows a title, a review count, report cards, and quick approve/reject actions.

- Only authorized teachers/admins can enter the queue or take an action.
- Show pending reports newest first by default, with a visible count.
- Show enough report context and the photo to make a decision.
- Present moderation actions with explicit visible text and accessible names, such as **Approve report** and **Reject report**. Show a confirmation step before applying a rejection and give clear success or error feedback identifying the report; do not allow an accidental one-tap rejection. Do not invent a mandatory rejection-reason policy.
- Record the actor, action, timestamp, and optional reason in an append-only event record.
- Reflect the decision on the report and notify its owner in-app.
- If the queue is empty, show a calm, clearly worded empty state.
- **Open:** screenshots do not show whether report claims use this same queue or a separate review workflow.

### 6.7 Claim and return workflow

- A member submits private evidence or contextual details through the claim dialog.
- The system records the request against one report and makes it visible only to the claimant and authorized staff.
- Staff review the request and record an approval or rejection. If approved, staff can mark the item returned/closed.
- The claimant sees the request status and a non-sensitive outcome notification.
- The report history records the outcome without exposing the claimant’s private evidence.
- The owner can cancel a still-pending claim. **Proposed**; validate with pilot staff.

### 6.8 School settings

The supplied administrator screen shows controls for member email/access status and for managing school locations.

- Add or update a school member by email and set their access status.
- Assign a role with least privilege (member, teacher/moderator, school admin). Explicit role selection is included in MVP 1 through ADM-01 (P0); it is necessary for the access-rights goal, although not clearly visible in the screenshot. MVP 2 may add invitations and account activation operations, but does not defer role selection.
- Provide a confirmation when changing or disabling a school member.
- List storage/hand-in locations with edit and remove controls; allow a new location to be added.
- Prevent deletion from breaking reports that reference a location. **Proposed:** archive/inactivate a location once used, while preserving its historical label.
- Enforce admin-only access both in the React UI and via Supabase Row Level Security (RLS).

### 6.9 Navigation, account, and notifications

- Desktop: a collapsible vertical sidebar for the board, My reports, history, moderation, and settings. The supplied images show a visible navigation rail and a separate sidebar-hidden board variant; the exact toggle state persistence is not depicted.
- Phone: a floating pill-shaped four-destination bottom bar for board, moderation, history, and profile/account. Hide destinations the member cannot access without leaving an awkward blank slot; preserve a stable order.
- Show a notification bell in the page header. At minimum, support in-app updates for moderation decisions and claim outcomes. Bell badge behavior and panel layout are not shown; treat them as product choices.
- Expose the current account and sign-out action in the profile area.
- Offer Thai and English language selection and persist the member’s preference. Keep navigation labels, dates, form errors, notifications, and status text localized.

## 7. MVPs and release boundaries

### MVP 1 — School pilot: discover, report, review, return

**Outcome:** one school can run the complete lost-and-found loop through a responsive browser application.

Includes:

- React web client, Supabase Auth, Postgres, and private Supabase Storage for optional report photos.
- School membership and role authorization: member, teacher/moderator, school admin.
- School-scoped board, report cards, report details, and status history.
- Search and all five reference filter dimensions.
- Missing/found report creation with optional photo and date validation.
- My reports.
- Teacher pending-review queue, approve/reject, and auditable status events.
- Private claim request and staff-reviewed resolution to returned/closed.
- Basic in-app notification records for report decisions and claim outcomes.
- School admin member access and location management.
- Thai and English interface strings; locale-aware dates.
- Desktop sidebar, sidebar-collapsed state, phone floating bottom navigation, and mobile filter sheet.
- Empty, loading, error, access denied, and upload-failure states.
- RLS policies and storage access tests.

**MVP 1 acceptance gate:** a member can submit a missing or found item, another authorized member can locate and open it, a teacher can review it, a member can submit a private claim, authorized staff can record a return, and the resulting record remains private to the correct school. The flow must work at narrow phone and desktop sizes and in both supported languages.

### MVP 2 — Reliable school operations

**Outcome:** school staff can operate the service consistently after the first pilot.

Includes:

- Admin member management for invitations or account activation, disable/reactivate, and visible access status; explicit role selection is delivered in MVP 1.
- Location lifecycle controls that preserve historical report references.
- Member notification inbox with read/unread state, filters, and deep links to the related report.
- Moderation and claim queue aging, assignment or handoff, and searchable status history.
- Configurable report categories and controlled translation labels, if the first pilot demonstrates a need.
- Export of school reports for authorized administrators, with audit logging and privacy review.
- Better observability for upload errors, delayed review, and cross-tenant access-denied events.

### Post-MVP candidates (not committed)

- Multiple schools per member or cross-school reports.
- Email/push notification channels.
- Duplicate detection or visual similarity suggestions.
- Bulk moderation and configurable retention policies.
- Advanced recovery analytics.

These are candidates only. None appears as a committed capability in the supplied references.

## 8. Success metrics

The images provide no usage baseline. The following are **proposed pilot targets**; measure baseline and adjust after usability testing and the first school cohort.

| Metric | Definition | Proposed initial target |
|---|---|---|
| **Resolved return rate** | Reports closed as returned / eligible found-item reports, reported by school and month. | Establish baseline in first 30 days; improve by 20% relative to baseline after 90 days without increasing false claims. |
| **Report completion** | Valid report submissions / report-form starts. | At least 80% of started forms complete during moderated usability tests. |
| **Time to submit** | Median time from opening composer to successful submission. | Under 2 minutes for a normal report, including an optional photo-free path. |
| **Search task success** | Test participants who find/open the intended seeded report in a scripted task. | At least 80% within 60 seconds on phone and desktop. |
| **Moderation speed** | Pending reports receiving a decision within one school business day. | At least 90% during pilot operating hours. |
| **Claim response** | Pending claim requests receiving an outcome within two school business days. | At least 90% during pilot operating hours. |
| **Data isolation** | Cross-school read/write attempts blocked by RLS and Storage policies. | 100% of security test cases blocked. |
| **Privacy incidents** | Confirmed unauthorized disclosure of claim evidence or private photos. | Zero. |

### Guardrails

Track report rejection rate, duplicate-report rate, abandoned form reasons, staff queue age, photo-upload failure rate, language-specific completion, mobile layout defects, and support requests. Do not collect private claim text in analytics events.

## 9. Non-functional requirements

### Security and privacy

- Use Supabase Auth for identity; authorization must not rely on a client-provided role string.
- Scope every business record and Storage object to a school.
- Enforce membership, role, and ownership checks in Postgres RLS and Storage policies.
- Keep claim evidence, moderation notes, and private notifications available only to their intended user and authorized staff.
- Store photos in a private bucket; issue short-lived signed URLs only after policy checks.
- Validate file type, file size, ownership, and metadata; strip unnecessary EXIF location metadata before storage or serving.
- Audit role changes, moderation decisions, claim decisions, and administrative location changes.
- Define retention/deletion behavior for withdrawn reports, accounts, photos, and audit events before launch.

### Performance and reliability

These are implementation targets to validate in the chosen hosting environment, not observations from the images.

- Keep initial board content responsive at common school Wi-Fi/mobile speeds; load card thumbnails lazily.
- Target p75 LCP under 2.5 seconds and p75 interaction readiness under 3.5 seconds on a representative mobile connection.
- Target p95 search/filter response under 1 second for a school with 10,000 reports, using indexed server-side queries and pagination.
- Paginate results and never fetch an unbounded report collection.
- Show useful progress/errors for photo upload and preserve form inputs after recoverable failure.
- Use a retry-safe submission path to avoid accidental duplicate reports.

### Accessibility and localization

- Meet WCAG 2.2 AA as the target, including keyboard access, visible focus, dialog semantics, screen-reader labels, contrast, status announcements, and target sizes.
- Do not communicate report type or lifecycle by color alone.
- Use 44×44 CSS px preferred touch targets, with no essential touch target below 24×24 CSS px.
- Support Thai and English strings, text expansion, Thai-capable fonts, locale-aware date display, and language changes without losing the current form/filter state.
- Store dates and timestamps in normalized formats; render locale-specific values at the UI boundary.

## 10. Assumptions and open decisions

| ID | Decision to confirm | Current proposal | Why it matters |
|---|---|---|---|
| A1 | Who may read the board? | Authenticated members of one school only. | Determines onboarding, RLS, and photo access. |
| A2 | How are members authenticated/invited? | Supabase Auth with school-admin or teacher-managed email membership. Login method remains open. | No sign-in screen or provider is shown. |
| A3 | Is report review mandatory? | New reports enter pending review; approved reports become searchable. | Moderation screens show a queue, but the board form says publish. |
| A4 | Who sees reporter identity? | The reporter and authorized staff always; other members only if the school explicitly chooses. | One detail view shows reporter name/class, but visibility rules are absent. |
| A5 | How are claim requests adjudicated? | Teacher/admin reviews private claim text and records approve/reject/returned. | A claim form is shown, but the full review screen is not. |
| A6 | What does “closed” mean? | Returned, cancelled, expired, or rejected; store a specific close reason. | The filter combines lifecycle outcomes. |
| A7 | What is the exact resolution/status taxonomy? | Keep report type separate from workflow status; agree labels with a school pilot. | The images show several badge combinations without a full state map. |
| A8 | Should filters auto-apply? | Yes, immediately, with clear selected values. | The mobile reference shows no Apply button. |
| A9 | Which categories and locations ship? | Start with visible categories and school-configurable locations. | Categories are examples; locations vary per school. |
| A10 | How long are reports/photos retained? | Keep until school-defined retention policy is approved; do not hard-delete audited decisions. | Retention is not shown but affects student data/privacy. |
| A11 | Is a member allowed to have multiple school memberships? | Model for tenant-safe membership, but expose one active school at a time in MVP 1. | Multi-school UI is not shown. |
| A12 | What is the preferred sign-in provider and age policy? | Decide with the pilot school and applicable privacy rules before launch. | Account screens and user age restrictions are not supplied. |

## 11. Release acceptance checklist

- [ ] All MVP 1 flows work with server-backed data; no production-critical data is stored only in browser state.
- [ ] A member cannot read another school’s reports, photos, claims, or notifications.
- [ ] A member cannot approve/reject reports or edit another member’s private claim.
- [ ] The reporter can see their own report state and claim outcome.
- [ ] A teacher can process a report decision and the history records actor/time/reason.
- [ ] Search, filters, sort/pagination, and empty states work on representative seeded content.
- [ ] Form validation is understandable in Thai and English, and a failed upload does not lose form content.
- [ ] The board and filter interactions work at 320px, 375px, 768px, 1024px, and 1440px widths.
- [ ] Keyboard, screen-reader, contrast, and touch-target checks pass against WCAG 2.2 AA.
- [ ] Product owner resolves A1–A7 and A10–A12 before production launch.

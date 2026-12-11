# FoundIt — Feature Requirements and MVP Acceptance

**Source:** User-supplied screenshots only. **Platform constraint:** React + Supabase.  
**Status:** Draft product requirements. “Proposed” marks behavior the screenshots do not determine.

## 1. Priority and release notation

- **P0 / MVP 1:** Required for the first school pilot and the end-to-end report-to-return loop.
- **P1 / MVP 2:** Required to operate the pilot reliably across school staff and routine administrative work.
- **P2 / Later:** Candidate capability only; do not make it a launch dependency.

A feature is accepted only when it works for the applicable role, on phone and desktop where applicable, in Thai and English, and through server-enforced authorization.

## 2. Core lifecycle definitions

Treat four concepts independently: **report type** (`missing` / `found`) identifies what the report is about; **report workflow status** (`pending`, `open`, `rejected`, `closed`) tracks moderation and report progress; **close reason** records why a report was closed; and **claim status** tracks a separate private claim (`pending`, `approved`, `declined`, `cancelled`, or `returned`). Claim status never substitutes for report workflow status.

### Proposed report lifecycle

```mermaid
stateDiagram-v2
  [*] --> PendingReview: member submits
  PendingReview --> Open: teacher approves
  PendingReview --> Rejected: teacher rejects
  Open --> Closed: member or authorized staff closes; retain close reason
  Rejected --> [*]
  Closed --> [*]
```

The visible filters suggest “searching,” “pending review,” and “closed.” Use **Open / Searching** as the displayed label for approved active reports and **Closed** as the generic report status and filter grouping for reports that are no longer active. Retain a separate close reason in the record; use **Returned** as a displayed resolution label only when the recorded close reason explicitly says the item was returned. Exact additional close reasons and the broader taxonomy remain subject to school validation.

### Proposed claim lifecycle

```mermaid
stateDiagram-v2
  [*] --> Pending: member submits private details
  Pending --> Approved: teacher/admin verifies
  Pending --> Declined: teacher/admin declines
  Pending --> Cancelled: claimant cancels
  Approved --> Returned: staff records handoff
  Returned --> [*]
```

A claim is a separate private record. Show **Return request pending** while a claim is pending; claim activity must not overwrite report type or report workflow status, or expose evidence in the report feed.

## 3. Role capability matrix

| Capability | Member | Teacher / moderator | School admin |
|---|---:|---:|---:|
| Read permitted school board | Yes | Yes | Yes |
| Create a missing/found report | Yes | Yes | Yes |
| Read own reports and claims | Yes | Yes | Yes |
| Submit a claim request | Yes | Yes | Yes |
| Review report queue | No | Yes | Yes |
| Approve/reject a report | No | Yes | Yes |
| Review claim evidence and record outcome | No | Proposed: Yes | Proposed: Yes |
| Manage school members and roles | No | No | Yes |
| Manage school locations | No | No | Yes |
| Read another member’s private claim evidence | No | Only for assigned/school review duty | Only when authorized for review |

## 4. Detailed feature requirements

### A. Application shell and navigation

| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| NAV-01 | Provide a desktop navigation rail with links to Board, My Reports, History, and teacher moderation, plus school administration for authorized admins. | Each destination has a visible label in expanded mode; current destination is visually and programmatically identified; restricted destinations are absent or inaccessible to unauthorized roles. | P0 |
| NAV-02 | Allow desktop sidebar collapse/hide. | Toggle has an accessible name and expanded state; content reflows without overlaying the board; preference may persist per device as a proposal. | P0 |
| NAV-03 | Provide the floating four-destination phone navigation shown in the reference. | Bar remains inside safe-area insets; active page is clear; it does not obscure the last card or a primary action; unauthorized destinations do not open protected pages. | P0 |
| NAV-04 | Provide account/profile access and sign-out. | Menu identifies the signed-in account, exposes sign-out, and returns the user to a safe signed-out route after success. | P0 |
| NAV-05 | Provide the header notification bell. | Bell is keyboard-accessible and has a descriptive accessible name; unread state is conveyed without color alone; selecting a notification opens its relevant report. | P0 for bell shell; P1 for full inbox |

### B. Board, cards, search, and filters

| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| BRD-01 | Show a school-scoped report board. | A member sees only records permitted by that school’s policy; loading, empty, no-result, error, and access-denied states are distinct and understandable. | P0 |
| BRD-02 | Show separate Report Found and Report Missing actions. | Each action opens the correct composer; the action label and report type remain explicit through submit and detail. | P0 |
| BRD-03 | Render photo-led report cards. | Card shows report-type text, item title, category, location, localized date, optional workflow badge, and image or placeholder; status meaning is not color-only. | P0 |
| BRD-04 | Open report details from a card. | Card is keyboard-operable; focus behavior is predictable; details expose full content, privacy-appropriate reporter identity, and status history. | P0 |
| BRD-05 | Search the board by text. | Search matches title and description; clearing search restores the current filter set; empty results explain how to clear or broaden criteria. | P0 |
| BRD-06 | Filter by report type. | Choices include all, missing, and found; selected choice has a visible and screen-reader-announced state. | P0 |
| BRD-07 | Filter by item category. | Initial list includes all, clothing, electronics, valuables, and other; labels are localized; later configuration is allowed without changing old records. | P0 |
| BRD-08 | Filter by location. | Choices include all locations and currently active school locations; old reports retain their historical location label if a location is retired. | P0 |
| BRD-09 | Filter by time range. | Choices match the reference: all time, yesterday, last 3 days, last week, and older; boundaries use the school’s configured time zone. | P0 |
| BRD-10 | Filter by report status. | Choices include all, searching/open, pending review, and closed; rejected reports are not accidentally shown as active. | P0 |
| BRD-11 | Present filters differently by viewport while preserving the same model. | Desktop uses compact inline controls or anchored menus; phone uses the reference full-height filter sheet; changing layout does not discard selections. | P0 |
| BRD-12 | Paginate and sort report results. | Only a bounded page is requested; default sort is newest first; the selected filters are applied before pagination. | P0 |

### C. Report submission and media

| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| RPT-01 | Create a missing-item report. | Required fields: item name, category, place lost, date lost, and description. Optional photo is clearly marked. Invalid/missing fields receive associated, localized messages. | P0 |
| RPT-02 | Create a found-item report. | Required fields: item name, category, place found, date found, and description. Optional hand-in/storage location and optional photo are available. | P0 |
| RPT-03 | Validate event date. | Future dates are blocked unless the school explicitly enables a documented exception; dates display in the chosen locale and persist as a normalized date/time. | P0 |
| RPT-04 | Upload an optional report photo to Supabase Storage. | Accept a documented set of safe image types; show progress, preview, remove/replace, and retry; a failed upload preserves all other form values. | P0 |
| RPT-05 | Submit report safely. | Duplicate submit is blocked while in progress; the user sees success/error feedback; a report cannot reference an upload that did not complete. | P0 |
| RPT-06 | Preserve author ownership and report history. | The server derives creator and school membership from authenticated context; the client cannot set `created_by`, moderation actor, or another school’s identifier arbitrarily. | P0 |
| RPT-07 | Allow edits/cancellation according to report state. | Proposed MVP rule: author may edit or withdraw while pending; after approval, changes to identity/category/location create an auditable event and may require re-review. | P0 policy; validate |

### D. My Reports and report history

| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| MYP-01 | Show a member’s own reports. | Only the authenticated member’s records appear; the board card design is reused; results include loading, empty, and error states. | P0 |
| MYP-02 | Make report state understandable. | Each report shows a readable state label and the latest status event; a member can open the record for details. | P0 |
| HIS-01 | Keep an append-only status history. | Each event records report/claim, previous and next state, actor, timestamp, and optional reason; users cannot edit historical events. | P0 |
| HIS-02 | Show user-appropriate history. | Member sees history for their own reports/claims; moderators see records needed for their duties; private evidence is excluded from general history. | P0 |

### E. Moderation and claim/return

| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| MOD-01 | Show pending report count and review queue. | Count matches the authorized school’s pending queue; list is paginated and sorted by oldest pending first or a documented default; empty state is explicit. | P0 |
| MOD-02 | Approve or reject a report. | Only moderator/admin can act; actions have explicit visible labels and accessible names **Approve report** and **Reject report**. Show a confirmation step before applying a rejection; provide clear success/error feedback identifying the report; action persists to the server and appends a history event. | P0 |
| MOD-03 | Add an optional decision reason. | Reason is retained for audit and visible only to intended roles; a rejection reason is shown to the reporter only if the school policy permits. | P0 |
| CLM-01 | Submit a private claim/return request. | Claim form is linked to one report; claimant text is stored separately from report content; claimant receives a receipt/status. | P0 |
| CLM-02 | Restrict claim evidence. | Only claimant and authorized reviewer can read claim details; evidence is never returned in board queries, report-card data, or general notifications. | P0 |
| CLM-03 | Review a claim and record a disposition. | Proposed workflow supports approve, decline, cancel, and returned; authorized actor/time/reason are audited. | P0, subject to school confirmation |
| CLM-04 | Close a report after confirmed return. | A report can be marked returned/closed only by an authorized role; the claimant and reporter receive a non-sensitive in-app update. | P0 |

### F. School administration

| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| ADM-01 | Add/update a school member by email. | Admin can enter an email, explicitly choose role/access state, save, and see a result; invalid email, unknown account, and duplicate membership have clear handling. Role selection is P0/MVP 1. | P0 |
| ADM-02 | Change member access. | Admin can activate/deactivate membership; disabling removes access immediately without deleting the member’s report history. | P0 |
| ADM-03 | Manage school locations. | Admin can create, rename, retire, and list locations; existing report references remain understandable after a location is retired. | P0 |
| ADM-04 | Gate administrative screens and writes. | Non-admins cannot access settings through navigation, direct URL, or direct Supabase API calls. | P0 |

### G. Localization, notifications, and accessibility

| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| LOC-01 | Support Thai and English. | Every user-facing string, validation message, status, filter, and notification has a translation; language choice persists and can be changed without clearing page state. | P0 |
| LOC-02 | Format dates by locale. | Thai locale uses the reference’s Thai month and Buddhist Era presentation; English locale uses Gregorian presentation; underlying values remain locale-neutral. | P0 |
| NOT-01 | Create in-app notifications for important state changes. | Owner receives report review result; claimant receives claim/return result; notifications contain no private proof. | P0 |
| NOT-02 | Mark notifications read and deep-link. | A member can open the notification destination and mark read/unread state; authorization is checked when the destination loads. | P1 |
| ACC-01 | Support keyboard and assistive technology. | All controls have accessible names, focus states, logical order, visible selection and status updates, semantic headings, and accessible modal/sheet behavior. | P0 |
| ACC-02 | Meet contrast and target-size requirements. | Normal text meets 4.5:1, large text/UI graphics meet applicable WCAG 2.2 AA criteria, and phone targets are 44×44 CSS px preferred. | P0 |
| ACC-03 | Respect reduced motion and safe areas. | Motion is restrained and disabled/reduced by preference; phone navigation and sheets respect device safe areas. | P0 |

## 5. MVP release map

| Release | Required features | Exit condition |
|---|---|---|
| **MVP 1 — School pilot** | NAV-01–05, BRD-01–12, RPT-01–07, MYP-01–02, HIS-01–02, MOD-01–03, CLM-01–04, ADM-01–04, LOC-01–02, NOT-01, ACC-01–03. | A member reports, another member discovers it, a moderator reviews it, a member submits a private claim, and staff record return. All writes use Supabase and all access rules pass RLS tests. |
| **MVP 2 — School operations** | Full notification inbox NOT-02; richer member invitation and account-activation operations; review queue aging and handoff; configurable categories; admin export and operational audit views, subject to privacy approval. Role selection is already delivered in MVP 1 through ADM-01 and is not new MVP 2 work. | Pilot staff can manage membership and review work without manual database operations. |
| **Later candidates** | Push/email, multi-school member UI, bulk moderation, image similarity, analytics dashboards. | Separate validation and approval required; none is needed to prove MVP 1. |

## 6. Key end-to-end acceptance scenarios

### Scenario A: Submit a found item

**Given** an authenticated member belongs to a school and the selected location is active, **when** they submit a valid found-item form with a title, category, date, place, description, and optional photo, **then** the report is saved under their school, its photo is private, it enters the configured review state, and the member sees a localized confirmation. If upload fails, the form remains recoverable and no published report points to a missing asset.

### Scenario B: Find a missing item on a phone

**Given** the member is on the Board at phone width, **when** they search a distinctive term, choose a report type and location in the filter sheet, **then** the sheet preserves selections, matching cards update, and the user can open a report without horizontal scrolling or losing access to the bottom navigation.

### Scenario C: Review a report

**Given** a teacher has the moderator role and a pending report exists, **when** the teacher approves or rejects it, **then** the report state changes once, the history records the teacher and time, the owner receives an in-app notice, and a second identical action cannot create a contradictory duplicate event.

### Scenario D: Protect a claim

**Given** a member has a plausible claim to a found report, **when** they send private details, **then** those details are visible only to the claimant and authorized reviewer, absent from report-card responses and ordinary notifications, and available for a decision through the authorized workflow.

### Scenario E: Enforce school isolation

**Given** members from two schools exist, **when** a member modifies a request ID, Storage path, or URL to target the other school’s records, **then** Supabase RLS/Storage policies deny access regardless of what the React interface displays.

### Scenario F: Administer locations safely

**Given** a school location is used by old reports, **when** an administrator retires it, **then** it is no longer offered for new reports while old report details preserve their original location meaning.

## 7. Instrumentation events

Use a small, privacy-conscious event set: `board_viewed`, `search_submitted`, `filter_changed`, `report_opened`, `report_form_started`, `report_submitted`, `photo_upload_failed`, `moderation_decision_recorded`, `claim_submitted`, `claim_decision_recorded`, `report_closed`, `language_changed`, and `notification_opened`.

Do not send claimant text, names, emails, exact report descriptions, photo URLs, or other sensitive content into analytics. Use opaque identifiers only when the analytics purpose and retention are approved.

## 8. Out of scope for MVP 1

No AI matching, user-to-user chat, public comments, global school search, location tracking, automated external notifications, advertising, payment, courier service, or native app. These exclusions keep the first release focused on the visible reference flows and reduce privacy risk.

# FoundIt — React + Supabase Architecture Proposal

**Status:** Proposed technical baseline for the screenshot-derived PRD.  
**Scope:** New product architecture. No existing code, framework setup, database, or deployment configuration was consulted.

## 1. Architecture decision

- **Frontend:** React single-page web application. **Recommended:** TypeScript for explicit report, role, locale, and lifecycle types; Vite as the build tool; a URL-aware router for Board, My Reports, report details, moderation, history, and settings.
- **Backend platform:** Supabase Auth, Postgres, Storage, and Row Level Security (RLS). Use Supabase Realtime only where a school pilot demonstrates a need for immediate queue or notification updates.
- **Client SDK:** `supabase-js` from browser code. The browser must never receive the Supabase service-role key.
- **Authorization:** Postgres RLS and Storage policies are the security boundary. Hiding a React route or button is helpful UX but is not authorization.
- **UI styling:** framework-agnostic CSS or a component system may be selected later, provided it follows `03-design-system.md`. No UI library is assumed by this specification.

Vite and TypeScript are recommendations, not user constraints. The fixed constraints are React and Supabase.

## 2. Logical architecture

```mermaid
flowchart LR
  User[School member / teacher / admin] --> React[React responsive web app]
  React --> Auth[Supabase Auth]
  React -->|RLS-protected queries| DB[(Supabase Postgres)]
  React -->|private object upload / signed read| Storage[Supabase Storage]
  React -->|atomic role-checked transitions| RPC[Postgres RPC / Edge Function]
  RPC --> DB
  RPC --> Notify[Notification records]
  Notify --> DB
  DB -. optional change feed .-> Realtime[Supabase Realtime]
  Realtime -. optional refresh .-> React
```

The user’s browser handles presentation, form state, search/filter state, and permitted data requests. Postgres owns persistent records and access policies. A small number of server-side operations enforce transitions that must update multiple rows atomically or require privileged invitation behavior.

## 3. Client organization

### Suggested route model

| Route shape | Page | Access |
|---|---|---|
| `/board` | School board, search and filters | Signed-in school member (unless the owner explicitly chooses public viewing) |
| `/reports/:reportId` | Report detail, history, claim action | Member of the report’s school; private fields further restricted |
| `/my-reports` | Current member’s reports | Signed-in member |
| `/moderation` | Pending report queue | Teacher/moderator or school admin |
| `/history` | User-visible report/claim history | Member’s own records; staff access according to role |
| `/school/settings` | Member access and location management | School admin |
| `/sign-in` | Authentication entry point | Public; exact provider is an open product decision |

Routes are proposals. The screenshots establish the named destinations but not URL syntax.

### Suggested React boundaries

- **Application shell:** locale provider, authenticated identity, school membership, page navigation, notification entry, responsive sidebar/bottom bar.
- **Board feature:** query state, report list, search/filter controls, empty/loading/error states.
- **Report feature:** card, detail page, report composer, photo upload, history, claim request.
- **Moderation feature:** pending list, decision controls, decision feedback.
- **School settings feature:** member access form and location editor.
- **Data access layer:** typed query/command functions for each feature; components should not build ad-hoc security-sensitive PostgREST filters inline.
- **Localization layer:** Thai and English message catalogs, date formatting, pluralization, and locale preference.

Use URL query parameters for shareable search/filter state. Keep transient form and dialog state in React. Persist business data only through Supabase.

## 4. Supabase data model

Every school-owned table includes `school_id` directly or through a parent relationship that can be checked efficiently. Use UUID primary keys, `created_at`/`updated_at` timestamps, foreign keys, explicit status checks, and indexes matching actual query patterns.

| Table | Purpose and key fields |
|---|---|
| `schools` | Tenant record: `id`, display name, time zone, active state, optional retention/configuration fields. |
| `profiles` | App-visible profile keyed by `auth.users.id`; name/class display fields only where the school policy allows; locale preference; timestamps. Keep identity metadata separate from report descriptions. |
| `school_memberships` | Access grant: `school_id`, `user_id` or invited email, `role` (`member`, `teacher`, `admin`), `status` (`invited`, `active`, `suspended`), who granted access, timestamps. Enforce one active membership per user/school. |
| `school_locations` | Configurable places: `id`, `school_id`, localized/display name, active/retired state, sort order, timestamps. Do not hard-delete a location still referenced by reports. |
| `reports` | Core item report: `id`, `school_id`, `created_by`, `type` (`missing`/`found`), `title`, `category_key`, `description`, `occurred_on`, `location_id`, historical `location_label`, optional `handoff_location_id`, `status` (`pending_review`, `open`, `rejected`, `closed`), `closed_reason`, reviewer metadata, timestamps. Avoid storing localized date strings. |
| `report_photos` | Optional photo metadata: `id`, `school_id`, `report_id`, private `storage_path`, content type, byte size, image dimensions, created time. Enforce one photo per report in MVP 1. |
| `report_status_events` | Append-only status history: report, school, prior/new status, actor, timestamp, public-safe reason. No private claim proof in this table. |
| `claim_requests` | Private claim: `id`, `school_id`, `report_id`, claimant, `private_details`, `status` (`pending`, `approved`, `declined`, `cancelled`), reviewer and outcome timestamps. If proof attachments are later needed, use their own private storage and policy. |
| `claim_status_events` | Append-only private claim decision trail; visible only to the claimant and authorized reviewers. |
| `notifications` | Recipient, school, event type, related report/claim, created/read timestamps. Render localized copy in React from safe event type and identifiers rather than copying private details into notification payload. |
| `audit_events` | Administrative access changes and sensitive operations: actor, school, action, target, timestamp, safe metadata. Append-only; do not log secret tokens or claim text. |

### Data design rules

1. Separate `type` from `status`; missing/found must not become a status value.
2. Use a constrained category key, not a free-form translated string, for the initial category list. Support localized labels at the presentation layer.
3. Store the event date as `date` if it represents a calendar date, plus an explicit time zone only if time-of-day matters. Store audit timestamps as UTC `timestamptz`.
4. Keep `location_label` snapshots so a renamed/retired location does not rewrite old report history.
5. Store report text and private claim text in separate tables with separate RLS policies.
6. Add indexes on `(school_id, status, created_at)`, `(school_id, type, status)`, `(school_id, location_id, occurred_on)`, and the search fields selected after pilot testing. Use Postgres full-text/trigram search only after validating Thai tokenization and query quality.
7. Paginate lists using a stable order, such as `(created_at DESC, id DESC)` or a tested cursor strategy. Do not request unbounded collections.

## 5. Authorization and RLS

### Identity and role source

- Supabase Auth authenticates the user.
- `school_memberships` determines the user’s active school role. Do not accept role claims from local storage, URL parameters, client-supplied metadata, or editable profile fields.
- Use a narrowly scoped helper function to check active membership/role only if direct policy expressions would be duplicated. If using `SECURITY DEFINER`, pin the `search_path`, minimize privileges, and test it against cross-school and suspended-membership cases.

### Policy matrix

| Data/action | Member | Teacher/moderator | Admin |
|---|---|---|---|
| Read school reports | Read allowed report fields for own active school | Same | Same |
| Create report | Insert only with `created_by = auth.uid()` and own active school | Same | Same |
| Edit report | Own reports only, within allowed state/fields | Moderation-authorized changes only | Moderation-authorized changes only |
| Read claim details | Own claims only | Only for school claim review duty | Only for school claim review duty |
| Insert claim | Own user ID, report in same active school | Same | Same |
| Decide report/claim | Denied | Allowed through validated transition | Allowed through validated transition |
| Manage membership/locations | Denied | Denied unless explicitly delegated | Allowed for own school only |
| Read notifications | Recipient only | Recipient only | Recipient only |
| Read photo objects | Only when underlying report is visible | Same | Same |

### RLS implementation requirements

- Enable RLS on every school-scoped table before inserting real data.
- Cover `SELECT`, `INSERT`, `UPDATE`, and `DELETE` separately. Prefer soft retire/close over destructive deletion for reports, events, and locations.
- Verify both the row’s `school_id` and the actor’s active membership. When rows reference a report, also verify that the parent and child school IDs match.
- Restrict update columns. A member must not update `school_id`, `created_by`, status, reviewer, or moderation reason directly.
- Require moderator/admin role for status transitions; the UI’s button visibility is not a substitute.
- Make audit/history tables immutable to normal client roles.
- Use explicit projections in queries; do not select private claim columns from report list/detail endpoints.
- Run automated policy tests using at least two schools and member, teacher, admin, suspended, and unauthenticated identities.

## 6. Storage and image processing

### Bucket proposal

Create a private bucket such as `report-photos`. Use object paths with server-validated identifiers, for example:

`<school-id>/<report-id>/<random-object-id>.<safe-extension>`

Do not use the original filename as the storage path. Do not issue a permanent public URL. Generate a short-lived signed URL after the user passes the same school/report access check as the database row.

### MVP media policy proposal

- One optional image per report.
- Accept JPEG, PNG, and WebP; reject SVG and executable/ambiguous formats.
- Suggested original limit: 8 MB. Validate MIME type, extension, and decoded image dimensions; never trust browser headers alone.
- Suggested client optimization: resize a large image so the longest edge is no more than 1600 px and encode a quality-controlled JPEG/WebP derivative. Preserve the original only if a school explicitly requires it.
- Remove location/GPS EXIF metadata before saving/serving.
- Keep the composer’s text fields when upload fails; allow retry or remove the image and continue without it.
- Delete unreferenced temporary uploads after an abandoned/failed report attempt through a scheduled cleanup job or a server-side cleanup path.

The exact size, compression, and retention values are proposed defaults and should be confirmed with image quality and storage-cost tests.

## 7. Secure commands and transaction boundaries

Direct RLS-protected selects/inserts are suitable for ordinary reads and draft creation. Use a Postgres RPC or Edge Function when a workflow must validate a role and update several records together.

Recommended atomic commands:

- `submit_report`: verify active member, validate school/location/category, create report in the configured review state, and append initial event.
- `decide_report`: verify teacher/admin role, lock the report row, ensure it is still pending, update status, append event, and create a notification for its owner.
- `submit_claim`: verify claimant is a school member, report is open/found and eligible, and create a private claim plus event/notification.
- `decide_claim`: verify reviewer role and pending state, update claim, append private event, and notify claimant.
- `mark_returned`: verify role and eligible state, close report with `returned` reason, append report event, and notify relevant parties.
- `manage_membership`: verify admin role for the school, change the membership status/role, and append an audit event. Invitations that create auth users should use Supabase Auth admin APIs only on a trusted server/Edge Function.

Each command must be idempotent or accept an idempotency key for user retries. Prevent two reviewers from producing conflicting decisions by using row locks and rechecking current status inside the transaction.

## 8. Search, filtering, and query behavior

- Apply school authorization and status visibility before the user’s text/filter predicates.
- Support the five reference dimensions: report type, category, location, time range, and lifecycle status.
- Normalize the client query state into stable IDs/keys; use display labels only for rendering.
- Decide search semantics with Thai-language test data. PostgreSQL full-text search may need a Thai-specific tokenizer or a carefully validated normalized substring/trigram strategy.
- Use server-side pagination, stable ordering, and bounded page sizes (for example, 24 cards per request as a proposed default).
- Ensure mobile filter-sheet changes map to the same query state as desktop controls.
- Do not return private fields in `reports` list/detail queries, even if the client currently does not render them.

## 9. Notifications and realtime

The bell in the references establishes an in-app notification entry point, but not its full behavior. MVP 1 can use a `notifications` table plus refresh-on-focus and explicit post-action refresh. This is simpler and sufficient for a pilot.

Add Supabase Realtime subscriptions only if the pilot needs immediate updates. If used, subscribe to the signed-in recipient’s rows or authorized school queue, re-check policy on data fetch, handle reconnects, and avoid broadcasting claim text. A websocket event should be treated as a refresh signal, not as a trusted authorization decision.

## 10. Environment and deployment safeguards

- Use separate Supabase development, staging, and production projects.
- Store only publishable/anon Supabase URL/key in the React client. Keep service-role and provider secrets in server-side secret storage.
- Apply database schema changes through versioned migrations; review RLS and Storage policies as part of each migration.
- Seed non-sensitive test schools, users, report states, and photos for UI testing; never copy real student claims into a lower environment.
- Require HTTPS in production and configure allowed origins/callbacks narrowly.
- Enable audit logging and backups appropriate to the chosen Supabase plan; document a restore exercise before pilot.
- Define account offboarding, claim/report retention, and data deletion procedures before storing real school data.

## 11. Verification plan

### Unit and component tests

- Validate Thai/English formatters, lifecycle labels, form validation, filters, and status transitions.
- Test `ReportCard`, composer, filter sheet, moderation controls, and empty/loading/error states with keyboard navigation.

### Supabase security tests

- Use at least two distinct school IDs and test cross-school reads/writes for each protected table and bucket.
- Verify a member cannot write status/reviewer fields or read another member’s claim details.
- Verify a suspended member loses access without deleting their reports.
- Verify a teacher can review only their active school’s queue and an admin can manage only their own school.
- Verify Storage signed URL creation refuses paths with mismatched school/report IDs.

### End-to-end tests

1. Member creates a missing report with no photo.
2. Member creates a found report with photo upload and sees it enter moderation.
3. Teacher approves and the report appears in the board/search result.
4. Another member submits a private claim; a third ordinary member cannot read its detail.
5. Teacher records a decision and a return; relevant parties see safe notifications and status history.
6. Admin updates a location and membership; old reports retain location history and the user’s role takes effect server-side.
7. Repeat critical flows in Thai and English at 375px phone and desktop widths.

## 12. Technical open decisions

1. Which Supabase Auth method does the pilot school require: password, email OTP, magic link, or managed identity provider?
2. Is there one school per user in MVP 1, or can a member switch between schools?
3. Are reports visible to all school members or only authenticated, verified members?
4. Is moderation mandatory for every report, and can admins configure it per report type?
5. Which text search strategy provides acceptable Thai-language results at expected school volume?
6. Should a claim be reviewed by a teacher, the report author, or both?
7. What retention and account deletion policy applies to student reports, photos, claims, and audit logs?
8. Which performance/availability targets and Supabase plan fit the pilot size?

# Task Handoff: FoundIt Figma UI Migration

## Goal

Continue the planning and, after the remaining approval, implementation of the FoundIt web UI refresh based on the user-provided Figma PNG exports. This is a details-only handoff: the committed design specification and implementation plan remain in their repository locations; no source files, screenshots, archives, or unrelated assets are copied into this brief.

## Requirements and constraints

- Refresh all depicted screens while retaining current functionality: Board, report detail/claim, My Reports, moderation, admin settings, and missing/found composer.
- Preserve current auth, roles, Supabase service contracts, RLS, RPCs, schema, private claims/leads, photo storage/access, and report persistence. No DB/RLS change is planned.
- Keep existing Lato/Josefin Sans/Noto Sans Thai font families and tune hierarchy only.
- Retain all current category options and add `Valuables`; do not rewrite stored values. Historical categories must remain visible and filterable.
- UI-only status groups: Active = `approved`; Waiting = `pending`; Closed = `claimed`, `returned`, `rejected`, `archived`. Board defaults Active; My Reports defaults All and remains owner-only.
- Board’s own non-public reports remain separate and owner-only; they obey the selected group and other Board filters and never appear in the public results.
- Desktop sidebar collapse is an accessible, user-controlled preference persisted locally. Missing/Found sub-items set the Board type; selecting Board resets type to All while preserving other filters.
- Mobile filter sheet uses draft selections: Apply commits; Cancel/Escape/backdrop discards; Clear resets to the current view default and stays open.
- Preserve all current admin settings capabilities. Defer the pictured system-history screen and navigation entry.
- Preserve the pre-existing untracked `Figma/` exports and Thai PDF in `docs/`; do not stage them accidentally.

## Project and current state

- Repository: `C:/Users/mark/Project/foundit` / remote `https://github.com/MarzSaksorn/foundit`
- Current branch: `feature/figma-ui-migration-plan`
- Current commit: `f04fce9a76150819de601b90ccceb29b237608be` — `docs: add FoundIt Figma migration plan`
- Remote branch was verified to point to the same commit. `main` / `origin/main` remains at `b188786edc5bcae2a06a8faac007dfc91031cbe` (`feat: move account settings into profile menu`). No merge or PR was performed.
- Working tree before creating this handoff: untracked `.planning/`, `Figma/`, and a Thai PDF under `docs/`; the two design documents are committed. After creating this brief, `docs/superpowers/handoffs/` is also untracked. These user-owned files/assets were intentionally left untouched except for creating this handoff.
- No application source changes have been made for this migration.
- No tests/builds/runtime checks were run for this planning-only branch. No deployment or production DB activity occurred.

## Architecture

- `src/App.tsx`: app shell, auth/session state, navigation/view state, Board filters and data flow, report composer lifecycle.
- `src/styles.css`: global theme tokens, component rules, desktop/mobile layout and responsive navigation.
- `src/lib/reports.ts`: report domain/status/filter/category/location contracts and local fixtures.
- `src/lib/live-reports.ts`: Supabase report, claim, lead, storage and moderation operations. Keep its APIs and data contracts unchanged for this UI task.
- `src/components/MyReportsView.tsx`: presentational owner-scoped report list and lead-count states; do not replace its data with the public Board feed.
- `src/lib/i18n.ts`: English/Thai messages.
- Existing tests under `src/` and RLS tests under `supabase/tests/` are regression contracts.
- Operational scripts in `package.json`: `npm run dev`, `npm run build`, `npm run test`, `npm run preview`. Supabase client expects `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; values are not in this handoff. Never put a service-role key in the browser.

## Development history and decisions

### Repository orientation and design discovery

- The user first asked to map the public repository, then supplied local Figma PNG exports after the connected Figma API lacked `file_content:read` scope. The PNG exports in `Figma/` were used as the design reference; no file API access was gained.
- The current UI is a React/TypeScript/Vite app already wired to Supabase, with demo-mode fallbacks. Existing CSS is warm-neutral/purple accented, which differs from the screenshots’ cooler sidebar and green/red/lime accents.
- The code has six persisted report statuses; the designs show broader group labels. Keep the DB enum unchanged and map in UI helpers.
- My Reports currently filters by type/search and receives user-owned data; new dimensions must not change its ownership boundary.

### Confirmed product decisions

The user approved the written design and settled the choices listed in “Requirements and constraints”. In particular, owner-only non-public Board rows remain separated and are filtered by status and other Board filters; they must never be mixed into public results.

### Committed planning documents

- `docs/superpowers/specs/2026-12-05-foundit-figma-ui-migration-design.md` — approved design specification.
- `docs/superpowers/plans/2026-12-05-foundit-figma-ui-migration.md` — detailed task plan with interfaces, TDD steps, review focus, and verification commands.
- Both were committed and pushed in `f04fce9`; no source changes are included.

## Status and verification

- **Completed:** Repository/design exploration; key behavior/privacy contracts identified; user decisions gathered; design spec approved; implementation plan prepared, validated, committed, and pushed.
- **Awaiting:** User review/approval of the detailed implementation plan and selection of execution method (native or subagent-driven). The user has not yet selected an execution method.
- **Tests/builds:** None run; this branch is documentation-only.
- **Known caveat:** The local `.planning/2026-12-05-foundit-figma-design-migration/` scratch notes are untracked and were not committed. Treat the committed spec and plan above as the authoritative handoff artifacts; verify any scratch notes before relying on them.
- **Deployment/transfer:** No deployment or transfer took place. The branch was pushed to `origin`; a PR was not created.

## Included files

- `docs/superpowers/handoffs/2026-12-05-foundit-figma-ui-migration.md` — this continuation brief.
- The already committed spec and plan are linked above; no source files were copied.

## How to continue

1. Check out or fetch `feature/figma-ui-migration-plan` and verify HEAD against `f04fce9a76150819de601b90ccceb29b237608be`.
2. Ask the user to review/approve `docs/superpowers/plans/2026-12-05-foundit-figma-ui-migration.md` and choose native or subagent-driven execution. The design spec itself is already approved.
3. After implementation-plan approval, create an isolated worktree/branch and execute its tasks with TDD. Start with filter-group/category helpers, then shared controls, Board/sidebar integration, My Reports, visual styling, and final verification. Follow the plan’s skill guidance for the chosen execution mode.
4. Preserve all untracked Figma assets and the Thai PDF. Stage only intentional source files during future code delivery.
5. Run focused Vitest tests as tasks land, then `npm run test` and `npm run build`; compare desktop/mobile behavior to the exports. Keep auth/RLS/privacy contracts unchanged. Stop and seek separate approval if a schema/policy/data change appears necessary.
6. Keep pushing, PR creation, merge, and deployment as separate actions requiring the appropriate authorization.

## Setup and verification

From the repository root, install dependencies only if needed using the project’s existing package manager/lockfile, then:

- `npm run test` — Vitest suite.
- `npm run build` — TypeScript check and Vite production build.
- `npm run dev` — local Vite development server; configured on port 3000.

No Supabase connection is needed for pure component/helper tests. Avoid production writes or migrations; this UI plan expects none.

## Not included

- No credentials, environment values, personal records, browser/session data, or connected-service tokens.
- No screenshots, `.fig`/`.figcraft` binaries, unrelated Thai PDF, or source-code copy; the original Figma exports remain in the local repository’s untracked `Figma/` directory.
- No archive, PR, merge, deployment, or production verification.

## Notes for the receiving agent

- The user approved the **design spec**. The detailed implementation plan is awaiting their approval, and execution method remains to be chosen.
- Do not infer pending-report visibility from frontend filters alone. Existing Supabase/RLS behavior remains the authorization boundary.
- Do not treat the feature branch as merged or deployed. Verify the remote state before continuing, since it may advance after this handoff was written.

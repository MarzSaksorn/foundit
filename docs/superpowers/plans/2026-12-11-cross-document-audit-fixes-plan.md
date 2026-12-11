# Cross-Document Audit Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align FoundIt’s product specs and interactive prototype with the actionable cross-document audit findings while preserving the prototype’s static-data boundary.

**Architecture:** Keep the existing vanilla JavaScript/Tailwind prototype. Normalize product contracts in the PRD, feature acceptance, and design system; render role controls and moderation confirmation from local demo data only. Add regression coverage to the current Playwright harness and a standard-library static spec-consistency test.

**Tech Stack:** Markdown, HTML, vanilla JavaScript, Tailwind CSS 3.4, Python `unittest`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-11-cross-document-audit-fixes-design.md`

## Global Constraints

- Preserve React/Supabase as the documented intended platform; do not connect the prototype to a backend.
- Keep Thai and English copy synchronized.
- Keep type, workflow status, close reason, and claim status distinct.
- Do not claim audit, accessibility, privacy, or security certification from prototype checks.
- Preserve existing routes, local-storage keys, primary navigation, and fixture-based behavior outside this scope.
- Run Git operations with the local author identity MarzSaksorn / mark94849@proton.me.

## Review Focus

- A missing optional hand-in location must not block report submission; test empty and selected values.
- A pending claim must not change the report’s workflow status or be labeled as the report being “claimed”; test visible labels and independent status.
- Closed reports must not be called returned unless their close reason is returned; test both cases.
- Rejection cancellation must leave the report pending and create no history event; test cancel and confirm paths.
- Role changes are local prototype state only; test selector names/values and avoid suggesting backend persistence or authorization.

---

### Task 1: Lock the document contract

**Files:**
- Modify: `docs/product-spec/01-product-requirements.md`
- Modify: `docs/product-spec/02-features-and-mvps.md`
- Modify: `docs/product-spec/03-design-system.md`
- Create: `foundit-prototype/tests/test_audit_spec_consistency.py`

**Interfaces:**
- Consumes: approved design decisions in `docs/superpowers/specs/2026-12-11-cross-document-audit-fixes-design.md`.
- Produces: consistent written contracts for optional hand-in location, role selection in MVP 1, report status/close reason/claim separation, badge labels, and moderation feedback.

- [ ] **Step 1: Write failing consistency tests**

Add `unittest` cases that read the three specs and assert: PRD says found hand-in/storage is optional; ADM-01 and MVP 1 include role selection while MVP 2 does not list it as new work; design guidance separates type/status/claim and defines “Closed” versus “Returned”; moderation requires clear confirmation/feedback.

- [ ] **Step 2: Run tests and verify they fail on the current documents**

Run: `python3 -m unittest discover -s foundit-prototype/tests -v`
Expected: failures for the unresolved hand-in wording, role-release duplication, and missing explicit badge/claim vocabulary.

- [ ] **Step 3: Update the PRD, feature spec, and design system**

Make the hand-in field optional and specify that it can remain blank. Keep ADM-01 at P0/MVP 1 and remove explicit role selection from MVP 2 while retaining invitation/activation operations there. Define report type, workflow status, close reason, and claim status independently. Define generic `Closed` and condition-specific `Returned` labels. Specify explicit accessible moderation action labels and confirmation/feedback states. Preserve other open product decisions rather than silently broadening scope.

- [ ] **Step 4: Run the consistency tests and verify they pass**

Run: `python3 -m unittest discover -s foundit-prototype/tests -v`
Expected: all document-consistency cases pass.

### Task 2: Add regression coverage for prototype fixes

**Files:**
- Modify: `foundit-prototype/verify.py`

**Interfaces:**
- Consumes: visible labels and flows in `foundit-prototype/index.html` and `app.js`.
- Produces: Playwright checks for role selection, optional hand-in, distinct report/claim labels, rejection confirmation/cancellation, and existing label/contrast/privacy/timestamp behavior.

- [ ] **Step 1: Add failing Playwright assertions**

Assert that the settings location field has a visible label; each member role selector has a visible localized label and accessible name; hand-in is visibly optional and can be left blank; a pending claim is labeled as pending and does not alter report status; closed records show `Closed` unless explicitly returned; reject opens a confirmation and cancel preserves the queue; confirming rejection removes the queue item and announces feedback; detail and activity history expose actor and localized timestamp; the claim dialog retains its privacy notice; lime badges use dark text.

- [ ] **Step 2: Run the harness and verify the new checks fail for expected missing behavior**

With the prototype server running at `http://127.0.0.1:8000`, run: `python3 foundit-prototype/verify.py`
Expected: new role/optional/confirmation/status assertions fail; existing checks continue to run and report any baseline issues.

### Task 3: Align settings, composers, lifecycle badges, and moderation interaction

**Files:**
- Modify: `foundit-prototype/index.html`
- Modify: `foundit-prototype/app.js`
- Modify: `foundit-prototype/src/styles.css` only if existing utility/component styles cannot meet layout requirements.
- Modify: `foundit-prototype/README.md`

**Interfaces:**
- Consumes: `MEMBERS` role values (`member`, `teacher`, `admin`) and report fields `status`, optional `closeReason`, optional `claim.status`.
- Produces: accessible localized role selectors, optional hand-in selection, explicit report/claim badge semantics, and a confirmed rejection path with feedback.

- [ ] **Step 1: Add visible and accessible settings controls**

Give the new-location field a persistent localized `<label>`. Render the sample members from a local data array with per-member role selectors labelled in Thai and English; update only demo state and announce the change. Clearly mark hand-in/storage optional and add a localized empty option.

- [ ] **Step 2: Implement separated lifecycle labels**

Add localized labels for `rejected`, generic `closed`, `returned`, and `claim pending`. Add `closeReason: "returned"` only to fixture records whose copy describes an actual return. Render a claim badge only for pending claims. Do not transform a pending claim into a report status. Keep `.badge-lime` dark-foreground behavior in both themes.

- [ ] **Step 3: Add rejection confirmation**

On reject, open a native `<dialog>` identifying the report and consequence, with localized Cancel and Reject actions. Cancel closes the dialog without mutating the report. Confirm invokes the existing local `decide` path, adds the event, updates the queue, and shows its existing error-tone toast. Approve remains a labelled action with success feedback.

- [ ] **Step 4: Update prototype documentation**

Update README interaction notes to describe visible role selectors, optional hand-in, rejection confirmation, and local-only demo behavior. Retain explicit no-backend/no-auth/no-persistence boundaries.

### Task 4: Verify and prepare the branch for delivery

**Files:**
- Rebuild: `foundit-prototype/styles.css` if `src/styles.css` changed.
- Do not modify generated standalone HTML unless the source build contract requires it.

**Interfaces:**
- Consumes: completed implementation and all tests above.
- Produces: a verified diff on branch `rebirth`, pushed after a local commit.

- [ ] **Step 1: Run all spec-consistency tests**

Run: `python3 -m unittest discover -s foundit-prototype/tests -v`
Expected: all tests pass.

- [ ] **Step 2: Run CSS build if source CSS changed**

Run: `cd foundit-prototype && npm run build`
Expected: successful Tailwind output.

- [ ] **Step 3: Run the full Playwright verification harness**

Run: `python3 foundit-prototype/verify.py`
Expected: all existing and added assertions pass with no browser console/page errors.

- [ ] **Step 4: Inspect the diff and repository state**

Run: `git diff --check && git status --short --branch && git diff --stat && git diff`
Expected: only the scoped specs, prototype, regression checks, and approved design/plan files changed; no generated screenshots or unrelated files are included.

- [ ] **Step 5: Commit and push the verified fix**

Stage only the reviewed files, commit with a concise audit-fix message, then push `rebirth` to `origin`. Verify the pushed commit matches `HEAD` and the working tree is clean.

## Self-review

- Spec coverage: visible badge/label/moderation/history/role/storage findings and role-scope contradiction each map to document edits and/or prototype regression tests. Initial-state-only upload and viewport findings remain outside this bounded fix because they require additional screenshot/interaction evidence and are already identified as unverified.
- Step scan: each task begins with failing tests where behavior is testable and ends with a concrete verification command.
- Type/interface consistency: member role values use `member`, `teacher`, `admin`; report workflow values remain independent from claim statuses; close reason is optional and only distinguishes an explicit return.
- Review focus cases are each pinned in tests in the task that owns them.
- Proportion: four bounded tasks cover a small, coupled docs-and-prototype remediation without backend or architectural scope creep.

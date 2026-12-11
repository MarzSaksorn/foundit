# Task 2 report — Regression coverage for prototype fixes

## Status

Implemented test-only changes in `foundit-prototype/verify.py`. No app, HTML, stylesheet, or README files were changed. The harness retains its existing checks, includes missing-control-safe probes for optional UI elements, and now exits with status 1 when its accumulated `problems` list is non-empty. The browser launcher falls back to `/usr/bin/chromium` when Playwright's bundled Chromium is unavailable.

## RED verification

Ran the required command from `/home/ubuntu/FoundIt`:

```text
python3 foundit-prototype/verify.py
```

First attempt exited **1 before executing checks** because Playwright's bundled executable was absent (`...chromium_headless_shell.../chrome-headless_shell`). The available system browser was `/usr/bin/chromium`; after adding a harness-only fallback, reran the same command. The second run completed the browser checks and exited **1** as required.

New-check failures on the completed run (four):

- `hand-in location is visibly optional` — `#composer-dialog #c-handin-field label[for='c-handin']` has no localized optional wording.
- `reject opens a localized confirmation` — clicking `#moderation-list [data-reject]` does not open a confirmation.
- `settings location field has a visible localized label` — `label[for='new-location']` is absent (the input has an accessible name but no visible label element).
- `member role selectors are present` — `#view-settings select` has no role selectors.

All remaining new checks passed, including visible report/hand-in labels and a blank hand-in control, distinct pending-claim/report status, rejection queue setup, detail and history actor/timestamps, Closed/Returned detail status, claim privacy notice, lime badge dark-text contrast, and other checks that found present controls. The original browser assertions all reported PASS; no baseline `FAIL` lines were emitted. Console reported one 404 resource-load error; the harness prints console errors separately from assertion failures.

## Test selectors and scenarios added

- `#rd-history li`: event text contains actor and timestamp digits; `#history-list li time`: visible localized activity timestamp and non-empty event/actor row.
- `#claim-dialog [data-i18n='claim.privacy']`: visible, non-empty localized privacy notice; after submitting `#claim-text`, `#rd-claim-alert` is visible while `#rd-status` remains hidden, distinguishing the pending claim from report status.
- `.badge-lime`: computed foreground RGB values are checked for dark text.
- `#composer-dialog #c-handin-field`, `label[for='c-handin']`, `#c-handin`: visible hand-in control/label, optional wording in Thai or English, and blank-capable enabled control. `label[for='c-location']` covers the persistent report-location label.
- `#moderation-list [data-reject]`: rejection confirmation, localized cancel preserving queue count, confirmation removing the local queue item, and non-empty live status/alert feedback.
- `label[for='new-location']`: visible settings location label. `#view-settings select`: member role selectors must exist and each must have a visible accessible label/name.
- Fixture card selected by Thai `เครื่องคิดเลข` or English `calculator`, then `#rd-status`: closed record displays Thai `คืนแล้ว` or English `returned`.
- `#my-grid .report-card`: locally submitted report becomes visible; no server persistence or authorization is asserted.

## Artifacts and scope

Screenshot files are ignored by git; `git check-ignore foundit-prototype/shots/desktop-board.png` confirmed that status. The existing untracked `docs/superpowers/` planning/spec files were left untouched. Commit scope is limited to `foundit-prototype/verify.py`.


## First fix round — strengthened regression expectations

**Scope:** Updated only `foundit-prototype/verify.py` for the test harness. No app, index, CSS, README, or fixture files were changed. The existing untracked `docs/superpowers/` files were left untouched; screenshots remain ignored.

**Required command:**

```text
python3 foundit-prototype/verify.py
```

**Result:** Exit code **1** against the running server at `http://127.0.0.1:8000`, as required for RED verification. The final run emitted **60 PASS** and **9 FAIL** assertion lines; the script completed its browser checks and accumulated all failures rather than stopping early. Exact failure lines:

```text
FAIL claim confirmation has a distinct Thai pending-claim label
FAIL claim confirmation has distinct English Return request pending label
FAIL hand-in location is visibly optional
FAIL reject opens a localized confirmation
FAIL rejection confirmation has a localized cancel action
FAIL rejection confirmation has a localized confirm action
FAIL settings location field has a visible localized label
FAIL member role selectors are present
FAIL generic closed fixture without returned reason is available
VERIFY_EXIT_CODE=1
```

The exact final summary also recorded:

```text
PASS activity history uses English month/day timestamp format in English locale
PASS explicitly returned fixture shows Returned
console errors: ['Failed to load resource: the server responded with a status of 404 (File not found)']
problems: ['claim confirmation has a distinct Thai pending-claim label', 'claim confirmation has distinct English Return request pending label', 'hand-in location is visibly optional', 'reject opens a localized confirmation', 'rejection confirmation has a localized cancel action', 'rejection confirmation has a localized confirm action', 'settings location field has a visible localized label', 'member role selectors are present', 'generic closed fixture without returned reason is available']
VERIFY_EXIT_CODE=1
```

The hand-in scenario now submits a valid report while `#c-handin` is blank and verifies that it appears in local report state. The claim test captures report status before submission, checks that status remains unchanged, and asserts distinct Thai and English pending-claim copy. Role checks now require actual visible localized label text plus a meaningful localized accessible name in both locales. History checks use a controlled fixture actor and check Thai and English date/time formatting. Rejection checks demand localized dialog, cancel and confirm actions plus newly visible rejection-specific feedback; missing dialog states explicitly record failures.

**Fixture limitation:** Existing closed fixtures both explicitly describe the item as returned (`Scientific calculator` and `Pale green lunch box`). No existing generic closed-without-return-reason fixture is available. Per instruction, no app fixture was created or changed; the harness records the missing fixture as an explicit failing check. The observed resource 404 is a separate baseline console issue, not an assertion failure.

**Test file:** `foundit-prototype/verify.py`


## Second fix round — scoped review follow-up

**Scope:** Updated only `foundit-prototype/verify.py` for test coverage; appended this report section as required. No app, index, CSS, README, or fixture changes were made.

**Required command:** `python3 foundit-prototype/verify.py` from `/home/ubuntu/FoundIt`, against the running server at `http://127.0.0.1:8000`.

**Result:** Exit code **1**. The generic-Closed regression is now exercised directly against `RPT-1035` (pale green lunch box; `status: closed`, no explicit `closeReason`) and fails both the expected generic `Closed` label and the exclusion of `Returned`. The explicitly returned fixture is independently exercised and passes. Privacy copy assertions now check exact Thai and English expected text while the claim dialog is open. The optional path submits with blank hand-in, verifies the hand-in control remains blank after success and the report appears both on the board and in local my-reports.

**Observability limit:** This no-backend prototype does not retain or expose a hand-in property on its report model. The post-submit blank control proves the UI control remains empty, not a persisted report-field value; no implementation hooks or storage assertions were added. Local report presence is verified as an observable outcome.

**Cross-task interface note for Task 3:** Task 3 should revise RPT-1035's description so it no longer says the lunch box was returned, while preserving a separate explicit-return fixture with `closeReason: returned`. This task remains test-only; the current failing RPT-1035 status assertion is the intended RED signal until implementation aligns.

**Remaining failures:** Two pending-claim label assertions, optional hand-in wording, reject confirmation/cancel/confirm behavior, settings location label, member role selectors, and the two generic-Closed status assertions. The original resource-load 404 remains a console error, separate from assertion failures.

**Exact final output:**

```text
PASS header language toggle is removed
PASS sidebar language toggle remains available
PASS sidebar school switcher is removed
PASS Thai school name is Phichai School
PASS desktop sidebar floats clear of all viewport edges
PASS desktop sidebar has pill-like rounded corners
PASS main content clears the expanded floating sidebar
PASS main content clears the collapsed floating sidebar
PASS dark-mode toggle remains reachable when sidebar is collapsed
PASS collapsed dark-mode toggle keeps its Thai accessible name
PASS sidebar dark-mode switch is available
PASS dark-mode switch exposes its initial off state
PASS dark-mode switch activates the dark theme and announces its state
PASS dark mode changes the page surface palette
PASS dark theme preference is saved
PASS dark theme preference is restored after reload
PASS switching back restores and saves light mode
PASS board renders 8 cards
PASS Thai board title renders
PASS no horizontal overflow at 1440
PASS search narrows to 1 card
PASS search clear restores 8 cards
PASS type dropdown opens
PASS missing filter shows 3 cards
PASS active filter count is 1
PASS detail dialog opens
PASS detail history has an event
PASS detail history exposes the controlled fixture actor
PASS detail history exposes a Thai-localized time
PASS detail history uses the Thai date format
PASS claim dialog opens
PASS claim dialog privacy notice remains visible
PASS claim dialog shows the Thai privacy restriction
PASS claim dialog shows the English privacy restriction
FAIL claim confirmation has a distinct Thai pending-claim label
FAIL claim confirmation has distinct English Return request pending label
PASS submitting a claim leaves report status unchanged
PASS lime status badges use dark text
PASS composer opens
PASS found-report hand-in location control is visible
PASS hand-in location has a visible localized label
FAIL hand-in location is visibly optional
PASS report location has a visible localized label
PASS hand-in location may be left blank
PASS composer validates required title
PASS optional hand-in is blank at submission
PASS valid report submits successfully with blank hand-in
PASS submitted report appears on board
PASS new blank-hand-in report is visible on the board
PASS optional hand-in remains blank after successful submission
PASS new report is visible in local my-reports state
PASS moderation view opens
PASS approving reduces the review queue
FAIL reject opens a localized confirmation
FAIL rejection confirmation has a localized cancel action
FAIL rejection confirmation has a localized confirm action
PASS English switch updates title
PASS English school name is Phichai School
PASS theme switch accessible name updates to English
FAIL settings location field has a visible localized label
FAIL member role selectors are present
PASS new location appears
PASS activity history has entries
PASS activity history identifies the controlled fixture decision-maker
PASS activity history exposes a Thai-localized time
PASS activity history uses English month/day timestamp format in English locale
PASS explicitly returned fixture shows Returned
FAIL RPT-1035 without closeReason displays generic Closed
FAIL RPT-1035 generic Closed is not mislabeled Returned
PASS no horizontal overflow at 390
PASS mobile bottom nav visible
PASS mobile filter sheet opens
PASS mobile found filter shows 5 cards

console errors: ['Failed to load resource: the server responded with a status of 404 (File not found)']
problems: ['claim confirmation has a distinct Thai pending-claim label', 'claim confirmation has distinct English Return request pending label', 'hand-in location is visibly optional', 'reject opens a localized confirmation', 'rejection confirmation has a localized cancel action', 'rejection confirmation has a localized confirm action', 'settings location field has a visible localized label', 'member role selectors are present', 'RPT-1035 without closeReason displays generic Closed', 'RPT-1035 generic Closed is not mislabeled Returned']
VERIFY_EXIT_CODE=1
```

**Diff check:** `git diff --check` exited **0** (no whitespace errors).

## Third fix round — retained optional hand-in value

**Finding addressed:** The optional hand-in test previously proved only that the form stayed blank after submission; the local report record did not retain or expose the field. Following test-first order, `foundit-prototype/verify.py` was first extended to assert that the submitted report's rendered UI exposes a retained empty hand-in value. The required harness run then failed specifically at `new blank-hand-in report retains an empty value in rendered report UI` because the record/card had no hand-in property.

**Implementation:** `foundit-prototype/app.js` now saves the found-report form's hand-in selection into the in-memory local report record, including an empty string, and renders that value in the report card. Empty values display a localized “Not specified” / “ไม่ระบุ” indication; the underlying value is observable on the visible rendered UI element as an empty `data-report-handin` attribute. No backend, durable persistence, or test-only hook was added. The existing blank-hand-in test path is unchanged apart from the new retained-value assertion; a selected-value case was not added to avoid broadening scope.

**Changed files:** `foundit-prototype/verify.py`, `foundit-prototype/app.js`, and this report.

**Required command:** `python3 foundit-prototype/verify.py` from `/home/ubuntu/FoundIt`, against `http://127.0.0.1:8000`.

**Exact final output and exit code:**

```text
PASS header language toggle is removed
PASS sidebar language toggle remains available
PASS sidebar school switcher is removed
PASS Thai school name is Phichai School
PASS desktop sidebar floats clear of all viewport edges
PASS desktop sidebar has pill-like rounded corners
PASS main content clears the expanded floating sidebar
PASS main content clears the collapsed floating sidebar
PASS dark-mode toggle remains reachable when sidebar is collapsed
PASS collapsed dark-mode toggle keeps its Thai accessible name
PASS sidebar dark-mode switch is available
PASS dark-mode switch exposes its initial off state
PASS dark-mode switch activates the dark theme and announces its state
PASS dark mode changes the page surface palette
PASS dark theme preference is saved
PASS dark theme preference is restored after reload
PASS switching back restores and saves light mode
PASS board renders 8 cards
PASS Thai board title renders
PASS no horizontal overflow at 1440
PASS search narrows to 1 card
PASS search clear restores 8 cards
PASS type dropdown opens
PASS missing filter shows 3 cards
PASS active filter count is 1
PASS detail dialog opens
PASS detail history has an event
PASS detail history exposes the controlled fixture actor
PASS detail history exposes a Thai-localized time
PASS detail history uses the Thai date format
PASS claim dialog opens
PASS claim dialog privacy notice remains visible
PASS claim dialog shows the Thai privacy restriction
PASS claim dialog shows the English privacy restriction
FAIL claim confirmation has a distinct Thai pending-claim label
FAIL claim confirmation has distinct English Return request pending label
PASS submitting a claim leaves report status unchanged
PASS lime status badges use dark text
PASS composer opens
PASS found-report hand-in location control is visible
PASS hand-in location has a visible localized label
FAIL hand-in location is visibly optional
PASS report location has a visible localized label
PASS hand-in location may be left blank
PASS composer validates required title
PASS optional hand-in is blank at submission
PASS valid report submits successfully with blank hand-in
PASS submitted report appears on board
PASS new blank-hand-in report is visible on the board
PASS optional hand-in remains blank after successful submission
PASS new report is visible in local my-reports state
PASS new blank-hand-in report retains an empty value in rendered report UI
PASS moderation view opens
PASS approving reduces the review queue
FAIL reject opens a localized confirmation
FAIL rejection confirmation has a localized cancel action
FAIL rejection confirmation has a localized confirm action
PASS English switch updates title
PASS English school name is Phichai School
PASS theme switch accessible name updates to English
FAIL settings location field has a visible localized label
FAIL member role selectors are present
PASS new location appears
PASS activity history has entries
PASS activity history identifies the controlled fixture decision-maker
PASS activity history exposes a Thai-localized time
PASS activity history uses English month/day timestamp format in English locale
PASS explicitly returned fixture shows Returned
FAIL RPT-1035 without closeReason displays generic Closed
FAIL RPT-1035 generic Closed is not mislabeled Returned
PASS no horizontal overflow at 390
PASS mobile bottom nav visible
PASS mobile filter sheet opens
PASS mobile found filter shows 5 cards

console errors: ['Failed to load resource: the server responded with a status of 404 (File not found)']
problems: ['claim confirmation has a distinct Thai pending-claim label', 'claim confirmation has distinct English Return request pending label', 'hand-in location is visibly optional', 'reject opens a localized confirmation', 'rejection confirmation has a localized cancel action', 'rejection confirmation has a localized confirm action', 'settings location field has a visible localized label', 'member role selectors are present', 'RPT-1035 without closeReason displays generic Closed', 'RPT-1035 generic Closed is not mislabeled Returned']

VERIFY_EXIT_CODE=1
```

The new rendered retained-empty-value assertion passes. The harness exits **1** because ten previously documented unrelated prototype assertions remain failing (claim pending labels, optional wording, rejection dialog/actions, settings location label, role selectors, and generic Closed status); the 404 resource-load console error also remains. The implementation is local in-memory state only and does not survive reloads.

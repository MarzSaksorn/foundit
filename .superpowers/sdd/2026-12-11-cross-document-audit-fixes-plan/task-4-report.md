# Task 4 report — Verify and prepare the branch for delivery

Base: `ecc53e02ac0fd4cfb25eac0c5d1a470ea591604d` (`rebirth`).

## Test-first favicon fix

Added a verifier assertion immediately after initial navigation and its 500 ms settle: `check(not console_errors, f"browser console/page errors are absent: {console_errors}")`. It checks both browser console errors and uncaught page errors already collected by the harness. Before product code changed, the assertion failed due to Chromium's `/favicon.ico` 404. The smallest source fix was an inline SVG favicon data URI in `foundit-prototype/index.html`; generated standalone HTML was not modified.

RED command:
```bash
(python3 -m http.server 8000 --directory foundit-prototype >/tmp/task4-red-server.log 2>&1 & echo $! >/tmp/task4-red-server.pid); sleep 1; set +e; python3 foundit-prototype/verify.py >/tmp/task4-red-harness.log 2>&1; code=$?; kill "$(cat /tmp/task4-red-server.pid)" 2>/dev/null; wait "$(cat /tmp/task4-red-server.pid)" 2>/dev/null; echo "RED_HARNESS_EXIT=$code"; grep -E 'FAIL browser console/page errors|problems:' /tmp/task4-red-harness.log; cat /tmp/task4-red-server.log; test "$code" -ne 0
```
RED output:
```text
RED_HARNESS_EXIT=1
FAIL browser console/page errors are absent: ['Failed to load resource: the server responded with a status of 404 (File not found)']
problems: ["browser console/page errors are absent: ['Failed to load resource: the server responded with a status of 404 (File not found)']"]
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /index.html HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /styles.css HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /app.js HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /assets/item-notebook.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /assets/item-pencilcase.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /assets/item-lunchbox.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /assets/item-lanyard.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /assets/item-bottle.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /assets/item-calculator.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /assets/item-earbuds.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /assets/item-umbrella.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:16] code 404, message File not found
127.0.0.1 - - [11/Dec/2026 05:25:16] "GET /favicon.ico HTTP/1.1" 404 -
127.0.0.1 - - [11/Dec/2026 05:25:18] "GET /index.html HTTP/1.1" 304 -
127.0.0.1 - - [11/Dec/2026 05:25:32] "GET /index.html HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:32] "GET /styles.css HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:32] "GET /app.js HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:33] "GET /assets/item-pencilcase.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:33] "GET /assets/item-notebook.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:33] "GET /assets/item-bottle.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:33] "GET /assets/item-earbuds.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:33] "GET /assets/item-umbrella.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:33] "GET /assets/item-lanyard.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:34] "GET /assets/item-calculator.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:25:34] "GET /assets/item-lunchbox.jpg HTTP/1.1" 200 -
```
## Required verification

1. Unit suite command: `python3 -m unittest discover -s foundit-prototype/tests -v` — exit **0**. Full output:
```text
test_found_hand_in_location_is_optional_and_may_be_blank (test_audit_spec_consistency.AuditSpecConsistencyTests.test_found_hand_in_location_is_optional_and_may_be_blank) ... ok
test_moderation_has_explicit_accessible_labels_and_feedback (test_audit_spec_consistency.AuditSpecConsistencyTests.test_moderation_has_explicit_accessible_labels_and_feedback) ... ok
test_role_selection_is_mvp1_and_not_new_mvp2_work (test_audit_spec_consistency.AuditSpecConsistencyTests.test_role_selection_is_mvp1_and_not_new_mvp2_work) ... ok
test_type_status_close_reason_and_claim_state_are_separate (test_audit_spec_consistency.AuditSpecConsistencyTests.test_type_status_close_reason_and_claim_state_are_separate) ... ok

----------------------------------------------------------------------
Ran 4 tests in 0.002s

OK
```

2. CSS build command: `(cd foundit-prototype && npm run build)` (equivalent to the requested `cd foundit-prototype && npm run build`) — exit **0**. Full output:
```text

> foundit-board-prototype@1.0.0 build
> tailwindcss -i ./src/styles.css -o ./styles.css --minify

Browserslist: caniuse-lite is outdated. Please run:
  npx update-browserslist-db@latest
  Why you should do it regularly: https://github.com/browserslist/update-db#readme

Rebuilding...

Done in 893ms.
```
Warning: Browserslist reports outdated `caniuse-lite` metadata; build succeeded.

3. Playwright command, with fresh static server started and stopped by the same shell sequence:
```bash
(python3 -m http.server 8000 --directory foundit-prototype >/tmp/task4-http.log 2>&1 & echo $! >/tmp/task4-http.pid); sleep 1; python3 foundit-prototype/verify.py > /tmp/task4-playwright.log 2>&1; pw=$?; kill "$(cat /tmp/task4-http.pid)" 2>/dev/null; wait "$(cat /tmp/task4-http.pid)" 2>/dev/null; echo "PLAYWRIGHT_EXIT=$pw"; cat /tmp/task4-playwright.log; echo "--- SERVER LOG ---"; cat /tmp/task4-http.log
```
The verifier exited **0**. Full verifier output:
```text
PASS browser console/page errors are absent: []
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
PASS claim confirmation has a distinct Thai pending-claim label
PASS claim confirmation has distinct English Return request pending label
PASS submitting a claim leaves report status unchanged
PASS lime status badges use dark text
PASS composer opens
PASS found-report hand-in location control is visible
PASS hand-in location has a visible localized label
PASS hand-in location is visibly optional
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
PASS new report retains selected hand-in value in rendered report UI
PASS moderation view opens
PASS approving reduces the review queue
PASS reject opens a localized confirmation
PASS cancelling rejection preserves moderation queue
PASS confirmed rejection removes item from local queue
PASS rejection feedback is newly visible after confirmation
PASS rejection feedback identifies a rejection outcome in the active language
PASS English switch updates title
PASS English school name is Phichai School
PASS theme switch accessible name updates to English
PASS settings location field has a visible localized label
PASS member role selectors are present
PASS th member role selector 1 has an actual visible localized label
PASS th member role selector 1 has a meaningful localized accessible name
PASS th member role selector 2 has an actual visible localized label
PASS th member role selector 2 has a meaningful localized accessible name
PASS th member role selector 3 has an actual visible localized label
PASS th member role selector 3 has a meaningful localized accessible name
PASS en member role selector 1 has an actual visible localized label
PASS en member role selector 1 has a meaningful localized accessible name
PASS en member role selector 2 has an actual visible localized label
PASS en member role selector 2 has a meaningful localized accessible name
PASS en member role selector 3 has an actual visible localized label
PASS en member role selector 3 has a meaningful localized accessible name
PASS new location appears
PASS activity history has entries
PASS activity history identifies the controlled fixture decision-maker
PASS activity history exposes a Thai-localized time
PASS activity history uses English month/day timestamp format in English locale
PASS explicitly returned fixture shows Returned
PASS RPT-1035 without closeReason displays generic Closed
PASS RPT-1035 generic Closed is not mislabeled Returned
PASS no horizontal overflow at 390
PASS mobile bottom nav visible
PASS mobile filter sheet opens
PASS mobile found filter shows 5 cards

console errors: none
problems: none
```
Full fresh server output:
```text
127.0.0.1 - - [11/Dec/2026 05:26:12] "GET /index.html HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:12] "GET /styles.css HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:12] "GET /app.js HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:13] "GET /assets/item-pencilcase.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:13] "GET /assets/item-notebook.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:13] "GET /assets/item-bottle.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:13] "GET /assets/item-umbrella.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:13] "GET /assets/item-earbuds.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:13] "GET /assets/item-lanyard.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:13] "GET /assets/item-calculator.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:13] "GET /assets/item-lunchbox.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:15] "GET /index.html HTTP/1.1" 304 -
127.0.0.1 - - [11/Dec/2026 05:26:29] "GET /index.html HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:29] "GET /styles.css HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:29] "GET /app.js HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:30] "GET /assets/item-pencilcase.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:30] "GET /assets/item-notebook.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:30] "GET /assets/item-bottle.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:30] "GET /assets/item-umbrella.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:30] "GET /assets/item-earbuds.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:30] "GET /assets/item-lanyard.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:30] "GET /assets/item-calculator.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:26:31] "GET /assets/item-lunchbox.jpg HTTP/1.1" 200 -
```
No console or page errors; server log contains no 404.

4. Diff check and inspection command: `git diff --check && git status --short --branch && git diff --stat && git diff` — exit **0**. Full output at pre-stage inspection:
```text
## rebirth...origin/rebirth [ahead 6]
 M foundit-prototype/index.html
 M foundit-prototype/verify.py
?? docs/superpowers/
 foundit-prototype/index.html | 1 +
 foundit-prototype/verify.py  | 1 +
 2 files changed, 2 insertions(+)
diff --git a/foundit-prototype/index.html b/foundit-prototype/index.html
index 5ecef87..b3aad55 100644
--- a/foundit-prototype/index.html
+++ b/foundit-prototype/index.html
@@ -5,6 +5,7 @@
     <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
     <title>FoundIt — บอร์ดรายงานสิ่งของ</title>
     <meta name="description" content="Interactive FoundIt lost-and-found board prototype built with Tailwind CSS and shadcn-style primitives." />
+    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%23187a63'/%3E%3Cpath d='M10 7h13v4H14v4h8v4h-8v7h-4z' fill='white'/%3E%3C/svg%3E" />
     <link rel="preconnect" href="https://fonts.googleapis.com" />
     <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
     <link
 diff --git a/foundit-prototype/verify.py b/foundit-prototype/verify.py
index d3cdc1d..b6575d4 100644
--- a/foundit-prototype/verify.py
+++ b/foundit-prototype/verify.py
@@ -38,6 +38,7 @@ with sync_playwright() as p:
     page.goto(URL, wait_until="networkidle")
     page.wait_for_timeout(500)

+    check(not console_errors, f"browser console/page errors are absent: {console_errors}")
     check(page.locator("header .lang-btn").count() == 0, "header language toggle is removed")
     check(page.locator("#sidebar .lang-btn").count() == 2, "sidebar language toggle remains available")
     check(page.locator("#school-switcher").count() == 0, "sidebar school switcher is removed")
INSPECTION_EXIT=0
```
Generated standalone HTML was not modified. No CSS source changed in this task; therefore rebuilt `foundit-prototype/styles.css` is unchanged.

## Scope and reviewed delivery

Changed implementation files: `foundit-prototype/verify.py` (browser console/page-error assertion) and `foundit-prototype/index.html` (inline SVG data-URI favicon). Approved delivery documents reviewed and included: `docs/superpowers/specs/2026-12-11-cross-document-audit-fixes-design.md` and `docs/superpowers/plans/2026-12-11-cross-document-audit-fixes-plan.md`. Required task artifact: this report. The scope intentionally preserves the static/no-backend boundary and changes no other product behavior.

## Carried Task 3 Minor / whole-branch review

Task 3 reviewer Minor deferred: Settings member-access hint still says “Access is enforced in the database,” which is misleading in a local-only prototype. This is explicitly carried for whole-branch review; it is not silently discarded or changed in Task 4.

## Remaining warnings, errors, concerns

The `caniuse-lite` outdated metadata warning remains non-fatal. Browser console/page errors are none after the favicon fix. The deferred database-enforcement copy concern requires triage in the required whole-branch review before any push. This task created a local commit only; no push was performed.

## Commit

Commit is to be created locally on `rebirth` with author `MarzSaksorn <mark94849@proton.me>`. Do not push until whole-branch review is complete.


## Fix round 1 — Full-harness browser error guard

Changed files: `foundit-prototype/verify.py` and this report only. The verifier continues to use one `console_errors` accumulator. It now collects both console errors and uncaught `pageerror` events from desktop and mobile pages, and asserts the accumulator is empty only after all mobile interactions. No production behavior changed.

### RED probe

Exact command:
```bash
(python3 -m http.server 8000 --directory foundit-prototype >/tmp/task4fix-red-server.log 2>&1 & echo $! >/tmp/task4fix-red-server.pid); sleep 1; set +e; python3 foundit-prototype/verify.py > /tmp/task4fix-red-harness.log 2>&1; code=$?; kill "$(cat /tmp/task4fix-red-server.pid)" 2>/dev/null; wait "$(cat /tmp/task4fix-red-server.pid)" 2>/dev/null; echo "RED_HARNESS_EXIT=$code"; cat /tmp/task4fix-red-harness.log; echo "--- SERVER LOG ---"; cat /tmp/task4fix-red-server.log; test "$code" -ne 0
```
A temporary `page.evaluate("console.error('synthetic check probe')")` was placed after desktop navigation/settle and removed before the green run. The full harness reached its final error assertion and failed as intended (exit 1):
```text
RED_HARNESS_EXIT=1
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
PASS claim confirmation has a distinct Thai pending-claim label
PASS claim confirmation has distinct English Return request pending label
PASS submitting a claim leaves report status unchanged
PASS lime status badges use dark text
PASS composer opens
PASS found-report hand-in location control is visible
PASS hand-in location has a visible localized label
PASS hand-in location is visibly optional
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
PASS new report retains selected hand-in value in rendered report UI
PASS moderation view opens
PASS approving reduces the review queue
PASS reject opens a localized confirmation
PASS cancelling rejection preserves moderation queue
PASS confirmed rejection removes item from local queue
PASS rejection feedback is newly visible after confirmation
PASS rejection feedback identifies a rejection outcome in the active language
PASS English switch updates title
PASS English school name is Phichai School
PASS theme switch accessible name updates to English
PASS settings location field has a visible localized label
PASS member role selectors are present
PASS th member role selector 1 has an actual visible localized label
PASS th member role selector 1 has a meaningful localized accessible name
PASS th member role selector 2 has an actual visible localized label
PASS th member role selector 2 has a meaningful localized accessible name
PASS th member role selector 3 has an actual visible localized label
PASS th member role selector 3 has a meaningful localized accessible name
PASS en member role selector 1 has an actual visible localized label
PASS en member role selector 1 has a meaningful localized accessible name
PASS en member role selector 2 has an actual visible localized label
PASS en member role selector 2 has a meaningful localized accessible name
PASS en member role selector 3 has an actual visible localized label
PASS en member role selector 3 has a meaningful localized accessible name
PASS new location appears
PASS activity history has entries
PASS activity history identifies the controlled fixture decision-maker
PASS activity history exposes a Thai-localized time
PASS activity history uses English month/day timestamp format in English locale
PASS explicitly returned fixture shows Returned
PASS RPT-1035 without closeReason displays generic Closed
PASS RPT-1035 generic Closed is not mislabeled Returned
PASS no horizontal overflow at 390
PASS mobile bottom nav visible
PASS mobile filter sheet opens
PASS mobile found filter shows 5 cards
FAIL browser console/page errors are absent: ['synthetic check probe']

console errors: ['synthetic check probe']
problems: ["browser console/page errors are absent: ['synthetic check probe']"]
--- SERVER LOG ---
127.0.0.1 - - [11/Dec/2026 05:31:34] "GET /index.html HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:34] "GET /styles.css HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:34] "GET /app.js HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:35] "GET /assets/item-notebook.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:35] "GET /assets/item-pencilcase.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:35] "GET /assets/item-earbuds.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:35] "GET /assets/item-bottle.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:35] "GET /assets/item-umbrella.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:35] "GET /assets/item-lanyard.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:35] "GET /assets/item-calculator.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:35] "GET /assets/item-lunchbox.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:37] "GET /index.html HTTP/1.1" 304 -
127.0.0.1 - - [11/Dec/2026 05:31:51] "GET /index.html HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:51] "GET /app.js HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:51] "GET /styles.css HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:52] "GET /assets/item-notebook.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:52] "GET /assets/item-pencilcase.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:52] "GET /assets/item-bottle.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:52] "GET /assets/item-umbrella.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:52] "GET /assets/item-earbuds.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:52] "GET /assets/item-calculator.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:52] "GET /assets/item-lanyard.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:31:53] "GET /assets/item-lunchbox.jpg HTTP/1.1" 200 -
```

### Final clean full-harness run

Exact covering command:
```bash
(python3 -m http.server 8000 --directory foundit-prototype >/tmp/task4fix-final-server.log 2>&1 & echo $! >/tmp/task4fix-final-server.pid); sleep 1; set +e; python3 foundit-prototype/verify.py > /tmp/task4fix-final-harness.log 2>&1; code=$?; kill "$(cat /tmp/task4fix-final-server.pid)" 2>/dev/null; wait "$(cat /tmp/task4fix-final-server.pid)" 2>/dev/null; echo "FINAL_HARNESS_EXIT=$code"; cat /tmp/task4fix-final-harness.log; echo "--- SERVER LOG ---"; cat /tmp/task4fix-final-server.log; test "$code" -eq 0
```
Exit code: **0**. Complete command output:
```text
FINAL_HARNESS_EXIT=0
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
PASS claim confirmation has a distinct Thai pending-claim label
PASS claim confirmation has distinct English Return request pending label
PASS submitting a claim leaves report status unchanged
PASS lime status badges use dark text
PASS composer opens
PASS found-report hand-in location control is visible
PASS hand-in location has a visible localized label
PASS hand-in location is visibly optional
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
PASS new report retains selected hand-in value in rendered report UI
PASS moderation view opens
PASS approving reduces the review queue
PASS reject opens a localized confirmation
PASS cancelling rejection preserves moderation queue
PASS confirmed rejection removes item from local queue
PASS rejection feedback is newly visible after confirmation
PASS rejection feedback identifies a rejection outcome in the active language
PASS English switch updates title
PASS English school name is Phichai School
PASS theme switch accessible name updates to English
PASS settings location field has a visible localized label
PASS member role selectors are present
PASS th member role selector 1 has an actual visible localized label
PASS th member role selector 1 has a meaningful localized accessible name
PASS th member role selector 2 has an actual visible localized label
PASS th member role selector 2 has a meaningful localized accessible name
PASS th member role selector 3 has an actual visible localized label
PASS th member role selector 3 has a meaningful localized accessible name
PASS en member role selector 1 has an actual visible localized label
PASS en member role selector 1 has a meaningful localized accessible name
PASS en member role selector 2 has an actual visible localized label
PASS en member role selector 2 has a meaningful localized accessible name
PASS en member role selector 3 has an actual visible localized label
PASS en member role selector 3 has a meaningful localized accessible name
PASS new location appears
PASS activity history has entries
PASS activity history identifies the controlled fixture decision-maker
PASS activity history exposes a Thai-localized time
PASS activity history uses English month/day timestamp format in English locale
PASS explicitly returned fixture shows Returned
PASS RPT-1035 without closeReason displays generic Closed
PASS RPT-1035 generic Closed is not mislabeled Returned
PASS no horizontal overflow at 390
PASS mobile bottom nav visible
PASS mobile filter sheet opens
PASS mobile found filter shows 5 cards
PASS browser console/page errors are absent: []

console errors: none
problems: none
--- SERVER LOG ---
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /index.html HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /styles.css HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /app.js HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /assets/item-pencilcase.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /assets/item-notebook.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /assets/item-bottle.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /assets/item-umbrella.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /assets/item-earbuds.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /assets/item-lanyard.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /assets/item-calculator.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:14] "GET /assets/item-lunchbox.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:16] "GET /index.html HTTP/1.1" 304 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /index.html HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /styles.css HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /app.js HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /assets/item-notebook.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /assets/item-pencilcase.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /assets/item-bottle.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /assets/item-umbrella.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /assets/item-lanyard.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /assets/item-earbuds.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:31] "GET /assets/item-calculator.jpg HTTP/1.1" 200 -
127.0.0.1 - - [11/Dec/2026 05:32:33] "GET /assets/item-lunchbox.jpg HTTP/1.1" 200 -
```

Remaining limitations: this improves the regression guard for errors emitted during this harness execution, including mobile uncaught exceptions; it does not claim coverage for browser states or interactions the harness does not exercise. No push was performed; whole-branch review remains mandatory before pushing.

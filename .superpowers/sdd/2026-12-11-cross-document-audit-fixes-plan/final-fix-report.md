# Final review fix-wave report

**Date:** 2026-12-11  
**Branch/base:** `rebirth`, starting at `eba9da6a29c52201bc91a2e24e873360df52e6d8`  
**Scope:** The three assigned final-review findings only. No backend, authorization, persistence, or CSS changes.

## Findings addressed and changed files

- `docs/product-spec/01-product-requirements.md`: removed role selection from MVP 2's member-management deliverables; that bullet now covers invitations/account activation, disable/reactivate, and visible access status, and clarifies that role selection is delivered in MVP 1.
- `foundit-prototype/tests/test_audit_spec_consistency.py`: added PRD MVP 2 consistency coverage and bilingual demo-only access-copy assertions.
- `foundit-prototype/verify.py`: requires localized selector labels without the `sr-only` class and with non-zero bounding-box geometry; asserts the correct localized demo-only access hint.
- `foundit-prototype/app.js`: renders each selector's localized label visibly and replaces both database-enforcement hints with local-demo-only/no-backend-authorization copy.
- `foundit-prototype/index.html`: updates the static Thai fallback hint to match the application dictionary.
- `.superpowers/sdd/2026-12-11-cross-document-audit-fixes-plan/final-fix-report.md`: this evidence report.

No source CSS changed; Tailwind was not rebuilt.

## RED evidence (before production/spec edits)

1. Added the spec-consistency and bilingual-copy assertions, then ran:

   ```text
   python3 -m unittest discover -s foundit-prototype/tests -v
   ```

   **Expected RED observed:** exit 1; 5 tests ran, with 2 failures. `test_role_selection_is_mvp1_and_not_new_mvp2_work` found `explicit role selection` in the MVP 2 admin-member bullet. `test_member_access_hint_is_local_demo_state_in_both_languages` found the stale database-enforcement wording. Remaining three tests passed.

2. Added the browser regression for actual visible label geometry/no `.sr-only` and for both localized hints, then ran the browser harness against a fresh static server rooted at `foundit-prototype`:

   ```text
   python3 foundit-prototype/verify.py
   ```

   **Expected RED observed:** exit 1. All prior behavior checks continued to pass; failures were the three role-selector visibility assertions in Thai, the three in English, and the Thai and English local-demo-hint assertions (8 failures total). The harness reported no console/page errors. An initial attempt used the repository root as the server root and failed before reaching relevant assertions; it was corrected by restarting the server in `foundit-prototype` and the valid RED run above completed.

## GREEN and final verification evidence

After applying the PRD and application fixes, the first unittest run exposed that the new PRD assertion also rejected the desired explanatory phrase “explicit role selection is delivered in MVP 1.” The requirement is that role selection not be MVP 2 work, not that MVP 2 omit a non-deferral clarification. The test was narrowed to reject “with explicit role selection” in the MVP 2 member-management bullet while permitting the clarification. That intermediate run was 4 passing / 1 failing; the final full run below is green.

### Full unittest suite

Command: `python3 -m unittest discover -s foundit-prototype/tests -v`

```text
test_found_hand_in_location_is_optional_and_may_be_blank (test_audit_spec_consistency.AuditSpecConsistencyTests.test_found_hand_in_location_is_optional_and_may_be_blank) ... ok
test_member_access_hint_is_local_demo_state_in_both_languages (test_audit_spec_consistency.AuditSpecConsistencyTests.test_member_access_hint_is_local_demo_state_in_both_languages) ... ok
test_moderation_has_explicit_accessible_labels_and_feedback (test_audit_spec_consistency.AuditSpecConsistencyTests.test_moderation_has_explicit_accessible_labels_and_feedback) ... ok
test_role_selection_is_mvp1_and_not_new_mvp2_work (test_audit_spec_consistency.AuditSpecConsistencyTests.test_role_selection_is_mvp1_and_not_new_mvp2_work) ... ok
test_type_status_close_reason_and_claim_state_are_separate (test_audit_spec_consistency.AuditSpecConsistencyTests.test_type_status_close_reason_and_claim_state_are_separate) ... ok

----------------------------------------------------------------------
Ran 5 tests in 0.003s

OK
```

### Fresh static server and full Playwright harness

The server was restarted immediately before the final harness run from `foundit-prototype`. Command: `python3 foundit-prototype/verify.py`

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
PASS th member access hint accurately describes local demo-only state
PASS en member role selector 1 has an actual visible localized label
PASS en member role selector 1 has a meaningful localized accessible name
PASS en member role selector 2 has an actual visible localized label
PASS en member role selector 2 has a meaningful localized accessible name
PASS en member role selector 3 has an actual visible localized label
PASS en member role selector 3 has a meaningful localized accessible name
PASS en member access hint accurately describes local demo-only state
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
```

### Diff check and inspection

Command: `git diff --check` — exit 0, no output. Reviewed `git status --short --branch`, `git diff --stat`, and the complete diff. The five code/spec files above are the only source changes; this report is the only added evidence artifact. No generated screenshots or unrelated files are included.

## Constraints and limitations

The prototype remains static: member role changes are only current-page demo state, and there is no backend authorization, database enforcement, auth, or durable persistence. Thai and English copy are synchronized. The existing role values remain `member`, `teacher`, and `admin`; lifecycle behavior and other previously approved behavior remain unchanged. No CSS rebuild was needed. This fix-wave commit is local and must not be pushed until the required scoped re-review and final fresh verification are complete.

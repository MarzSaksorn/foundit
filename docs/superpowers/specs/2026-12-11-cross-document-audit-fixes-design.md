# FoundIt Audit-Fix Design

**Date:** 2026-12-11
**Mode:** Redesign · Preserve. Keep the existing Thai/English visual language, page structure, Tailwind/shadcn-style conventions, and prototype-only data boundary.

## Intent

Align the four product specs and the interactive prototype with the actionable findings in the mockup–documentation audit. Fix only gaps supported by explicit requirements; preserve behaviors the current prototype already handles correctly.

## Approaches considered

1. **Specs only:** resolve written contradictions, but leave the prototype demonstrating known gaps. Rejected because the user selected the combined scope.
2. **Specs + prototype (selected):** reconcile the written requirements and bring the prototype’s affected controls and copy into line. This provides one coherent planning baseline while keeping the prototype explicitly static and non-production.

## Decisions and rationale

- Keep report type (`missing` / `found`), report workflow status (`pending`, `open`, `rejected`, `closed`), and claim status as separate concepts. The type and workflow status can coexist; claim activity must not masquerade as a report status.
- Use “Return request pending” (localized) when a claim is pending. Use “Closed” as the generic report status; only show “Returned” where the data explicitly records a return reason.
- Mark the found-report hand-in/storage location optional in the PRD and prototype, following the explicit RPT-02 acceptance criterion.
- Treat explicit member role selection as MVP 1: ADM-01 is P0 and the MVP 1 feature list includes it. Remove the conflicting MVP 2 duplication and document invitations/account activation as later operations work. The prototype selector remains local-only and does not imply backend authorization.
- Require visible action text or accessible names for moderation; retain immediate success/error feedback and add a confirmation step before rejection. Do not invent a mandatory rejection-reason policy.
- Preserve current accessible lime foreground, persistent composer labels, claim privacy reassurance, visible moderation button labels, action feedback, and localized history timestamps; add regression checks rather than rewriting them.
- Add a visible label to the settings location input and explicit role selectors to the member rows. Keep location retirement—not hard deletion—as the interaction.

## Design read

The artifact is a school-service prototype for students, teachers, and administrators. It remains calm, compact, Thai-first, bilingual, and information-dense, using the existing warm canvas, dark ink, deep green/red actions, restrained borders, and current spacing. Motion stays unchanged and reduced-motion support is preserved. This is a targeted preserve-mode correction, not a redesign.

## Scope

**Update:** `docs/product-spec/01-product-requirements.md`, `02-features-and-mvps.md`, and `03-design-system.md`; `foundit-prototype/index.html`, `app.js`, and source CSS only if required; `foundit-prototype/verify.py`; rebuild generated `styles.css` only if source CSS changes. Keep architecture/backend claims unchanged because the prototype has no Supabase or auth integration.

**Do not:** implement backend persistence, invitations, role enforcement, moderation APIs, claim adjudication, upload retries, or security/accessibility certification. The static prototype remains a demonstration.

## Highest-risk change

The MVP 1/MVP 2 role-selection conflict is a product release decision. This proposal chooses MVP 1 because ADM-01 is explicitly P0 and included in the MVP 1 feature list. The updated specs must state this consistently and retain the prototype-only caveat.

## Verification

Extend the existing Playwright check to assert visible persistent settings labels, the optional hand-in marker and empty-value path, distinct type/status/claim labels, accessible role selectors, rejection confirmation/cancel/feedback, and timestamps. Run the full existing browser verification and the CSS build if source styles change. Do not claim screenshot findings are independently validated: the supplied screenshot files were not present in the workspace.

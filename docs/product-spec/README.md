# FoundIt — Screenshot-Derived Product Specification

This document set defines a new product from the supplied reference screens. It does not describe or depend on any pre-existing application, implementation, database, or product history.

## Documents

1. [Product Requirements Document](01-product-requirements.md) — problem, goals, actors, end-to-end product requirements, MVP boundaries, success measures, and open decisions.
2. [Feature Requirements and MVP Acceptance](02-features-and-mvps.md) — prioritized requirements with testable acceptance criteria and release mapping.
3. [Visual Design System](03-design-system.md) — screenshot-derived tokens, page patterns, components, responsive rules, and accessibility requirements.
4. [React + Supabase Architecture](04-react-supabase-architecture.md) — a clean, proposed technical architecture using React and Supabase.

## Evidence rules

- **Observed** means the feature, label, or layout is visible in one or more supplied screenshots.
- **Derived** means the requirement is a direct implication of a visible workflow (for example, a private claim form requires private claim data).
- **Proposed** means the screenshots do not settle the behavior and the document recommends a default for planning.
- **Open** means a product owner or pilot school must decide before production.

The reference set includes the desktop board with and without a visible sidebar, the phone board, the long phone filter sheet, missing/found report dialogs, a report detail and claim dialog, My Reports, teacher moderation, and school-admin settings. The long filter screenshot was inspected in five ordered overlapping crops because its small labels were not reliably readable in the full-height preview.

## Platform constraint

The requested implementation framework is **React** and the requested backend platform is **Supabase**. The architecture document recommends React + TypeScript + Vite and Supabase Auth, Postgres, and Storage, but makes clear which decisions are recommendations rather than screenshot facts.

## Use

Treat this as a planning baseline, not as proof of user demand or a substitute for pilot validation. Confirm the open decisions in the PRD before implementation, especially board visibility, moderation policy, reporter identity visibility, and claim adjudication.

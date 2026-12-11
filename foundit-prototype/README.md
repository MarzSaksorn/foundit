# FoundIt Board — interactive prototype

A front-end prototype of the FoundIt school lost-and-found board, built with Tailwind CSS and shadcn/ui-style primitives. It is a static demo with no backend/API, authentication, or durable persistence; report, claim, location, member-role, and moderation changes exist only in in-memory page state. `localStorage` is used only for theme and sidebar display preferences.

## Open it

- **Single file:** open `FoundIt Board.html` in any modern browser. Styles, script, and item photos are embedded, so it works without a server.
- **Source version:** serve this folder over HTTP (opening `index.html` from disk works too, but a local server is more reliable):

  ```bash
  cd foundit-prototype
  python3 -m http.server 8000
  # http://localhost:8000
  ```

## What works

| Area | Interaction |
| --- | --- |
| Board | Search by title, description, location, category, or ID; newest/oldest sorting; empty and no-results states |
| Filters | Five desktop dropdowns (type, category, location, time, status) and a mobile filter sheet with immediate apply |
| Report detail | Photo, description, metadata, status history, and a private claim action |
| Claim flow | Validates at least 10 characters, then records a pending claim and updates the detail view |
| Composer | Separate found/missing forms, required-field validation, optional hand-in/storage selection and photo preview, and submission into the review queue |
| Moderation | Pending queue with labelled approve/reject actions; rejection asks for confirmation, and decisions update the local queue with feedback |
| My reports | Status counts and the member's own report cards |
| History | Append-only activity feed generated from report events |
| School settings | Location list with retire/restore, adding a location, and visible per-member role selectors (demo state only) |
| Language | Full Thai/English switch, including dates (Buddhist era for Thai, Gregorian for English) |
| Theme | Persistent light/dark switch in the floating sidebar, localized in Thai and English, and usable while collapsed |
| Navigation | Collapsible desktop rail, phone bottom bar, notification panel, and prototype "Tweaks" panel |

The data lives in `app.js` as a small in-memory fixture. Submitting a report or claim, changing a member role, retiring a location, or moderating a report changes only the current page session; reloading resets these demo changes. No backend, database, auth, account security, or durable report persistence is implemented.

## Project structure

```text
foundit-prototype/
├── FoundIt Board.html      # self-contained build
├── index.html              # page shell and component markup
├── app.js                  # fixtures, i18n, filtering, dialogs, views
├── styles.css              # compiled Tailwind output
├── src/styles.css          # Tailwind source and shadcn-style component classes
├── tailwind.config.js      # semantic color, radius, shadow, motion tokens
├── package.json            # build scripts
├── package-lock.json       # pinned build dependencies
├── verify.py               # Playwright acceptance checks
└── assets/                 # item photography used by report cards
```

## Rebuilding the CSS

```bash
npm install
npm run build      # minified styles.css
npm run dev        # watch mode
python3 build-standalone.py   # regenerate FoundIt Board.html
```

## Design tokens

The light theme follows the FoundIt references: warm canvas `#FEFDF7`, pale blue-gray navigation `#F0F4F7`, found green `#246D5B`, missing red `#9F2B2C`, and a dark ink foreground. A coordinated dark palette uses the same semantic HSL CSS variables, persisted through `localStorage`. Both palettes are consumed through Tailwind classes such as `bg-background`, `text-muted-foreground`, `border-border`, and `bg-primary`. Components follow shadcn conventions: `Button` variants, `Card`, `Badge`, `Input`, `Dialog`, and `Sheet`-style panels.

## Prototype boundaries

- No backend/API, auth, file storage, RLS, or durable persistence. Report, claim, settings, role, and moderation state is local to the current page session; only theme/sidebar display preferences use `localStorage`.
- Rejection requires confirmation; confirmation does not request or record a rejection reason.
- The composer's date control uses the browser's locale format.
- "Sign out" and "Invite member" show informational toasts.

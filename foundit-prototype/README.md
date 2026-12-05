# FoundIt Board — interactive prototype

A front-end prototype of the FoundIt school lost-and-found board, built with Tailwind CSS and shadcn/ui-style primitives. It is a static prototype: there is no Supabase connection, authentication, or persistence.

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
| Composer | Separate found/missing forms, required-field validation, optional photo preview, and submission into the review queue |
| Moderation | Pending queue with approve/reject actions; approvals publish to the board |
| My reports | Status counts and the member's own report cards |
| History | Append-only activity feed generated from report events |
| School settings | Location list with retire/restore, adding a location, and a member list |
| Language | Full Thai/English switch, including dates (Buddhist era for Thai, Gregorian for English) |
| Theme | Persistent light/dark switch in the floating sidebar, localized in Thai and English, and usable while collapsed |
| Navigation | Collapsible desktop rail, phone bottom bar, notification panel, and prototype "Tweaks" panel |

The data lives in `app.js` as a small in-memory fixture. Submitting a report or claim changes it for the current page session only.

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

- No backend, auth, file storage, or RLS. Claims and reports are local fixtures.
- Moderation decisions are immediate; there is no rejection-reason dialog.
- The composer's date control uses the browser's locale format.
- "Sign out" and "Invite member" show informational toasts.

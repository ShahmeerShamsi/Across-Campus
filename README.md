# Across Campus
**Connecting the campus.** One place for every event, notice, job fair, sports fixture and e-sports tournament on our campus.

Built with **HTML, CSS and vanilla JavaScript only** — no frameworks, no libraries.

## How to run
Download or clone the repo and open `index.html` in a browser. Nothing to install.
(Tip: in VS Code, the "Live Server" extension auto-reloads the page while you edit.)

## Pages
| Page | File | Owner |
|---|---|---|
| Home | `index.html`, `js/home.js` | Member 1 (Lead) |
| About / Contact | `about.html`, `js/about.js` | Member 1 (Lead) |
| Shared header, footer, modal, validation | `js/main.js`, `css/style.css` | Member 1 (Lead) |
| Mock database | `js/data.js` | Member 1 (everyone adds their section) |
| Events | `events.html`, `js/events.js` | Member 2 |
| Event Details | `event-details.html`, `js/details.js` | Member 2 |
| My Schedule | `schedule.html`, `js/schedule.js` | Member 2 |
| News & Notices | `news.html`, `js/news.js` | Member 3 |
| Job Fairs | `job-fairs.html`, `js/jobs.js` | Member 3 |
| Blogs | `blogs.html`, `js/blogs.js` | Member 3 |
| Sports | `sports.html`, `js/sports.js` | Member 4 |
| E-Sports | `esports.html`, `js/esports.js`, `images/` | Member 4 |
| Organizers (Submit an Event) | `organizers.html`, `js/organizers.js` | Member 4 |

## Features
- Live search, category filters, date filter and sorting (Events)
- Bookmarks and a "My Schedule" page saved with `localStorage`, with clash warnings, `.ics` calendar export and a print view
- RSVP modal (native `<dialog>`) with client-side validation and a confirmation message
- Pinned and urgent notices shown first
- Job fair company search and a saved "what to bring" checklist
- Sports fixtures, tournament dates and a team sign-up form
- E-Sports countdown timers (GTA VI and FIFA) and an online registration form
- Blog reading view with a progress bar and adjustable text size
- Contact form, plus a separate Organizers page with a "Submit an Event" form
- Ticket information on ticketed events (e.g. Qawwali Night: PKR 500 at SAC)
- Light / dark mode switch (🌙 button in the header), remembered between visits
- Responsive (phone, tablet, desktop) and accessible: skip link, keyboard navigation, labels, ARIA, focus styles, AA colour contrast, reduced-motion support

## Notes
- All data is sample data in `js/data.js`. Most event dates are relative to today, so the demo always looks current.
- **Fixed dates:** Qawwali Night is Friday 18 December 2026, 5–10 PM. **E-Sports dates are fixed** too (`ESPORTS_TOURNAMENTS` in `js/data.js`). Move them forward if they pass before your presentation.
- Forms save to the browser's `localStorage` (no server), so they show the full flow without needing a database.
- **E-Sports pictures:** the cards show original illustrations. To use real game images, save them as `images/gta6.jpg` and `images/fifa.jpg` (see `images/README.txt`).

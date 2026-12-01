# Plan: App shell and Dashboard UI (with dummy data)

> **Status: approved on 2 December 2026.** Answers to questions 1 to 8: all yes, as recommended. One change: the "Dev data" badge is
> neutral grey (`stone-muted` and `ink-secondary`), not amber. Also approved: updating `docs/04-api.md` section 6 with the new fields (in part 2).
> Built in two parts: **Part 1** (the shell, steps 1 to 12) is built. **Part 2** (the widgets, steps 13 to 25) starts only after the owner says "go".

*Draft 1 · 2 December 2026 · Sources: PRD 7.4, Architecture 13, API 4 and 6 (and 13.2 for `Task`), plan `auth.md` 2.3,
the existing client code, and the Stitch screen "Make My Marriage - Wedding Dashboard" (project "Make My Merriage").
Stitch has **no** dashboard state screens (loading, empty, wedding day and so on), only the one normal screen.*

---

## 1. Goal and what is out of scope

**Goal.** Every logged-in planning page (`/app/...`) sits inside one app shell: a left sidebar with the menu and a user row,
and a page area on the right. The Dashboard at `/app` looks like the Stitch screen and is filled with dummy data that has
the same shape as the real `GET /api/dashboard` answer. When the real endpoint exists, one function changes and the screen stays the same.

**In scope**
- The app shell: sidebar (logo, 11 menu items with icons, Settings, user row with initials, name, role and Log out) and the page frame.
- The temporary "Logged in as" text and Log out button go away on member pages. Log out moves into the user row.
- Every menu link opens its placeholder page inside the shell.
- The Dashboard page with all the widgets from the Stitch screen, a loading skeleton, an error state, and a few cheap extra states (section 5).
- Dummy data behind one hook, `useDashboard`.
- Small motion: count-up numbers, bars that fill, cards that lift on hover. All turned off by "reduce motion".
- A development-only way to open the dashboard before the wedding feature exists (section 4).

**Out of scope**
- Real dashboard data, `GET /api/dashboard`, the wedding feature, any backend change.
- Phone layouts (bottom navigation bar and so on). Below 1024 px the sidebar collapses (section 2), but the page is not polished for phones.
- Actions that change data. Buttons such as "Send to 22 families" or "Remind 81 families" only open the right page (question 4).
- Recent activity list (PRD P2). Only the single "last reply" line from the design is shown (question 1).

---

## 2. Components and files, in build order

### What the Stitch screen shows (desktop, 1120 px content column)

| Part | Content |
| --- | --- |
| Sidebar, 256 px, white | "MM" logo and "Make My Marriage". Menu: Dashboard, Events, Guests, Invitations, Card, Tasks, Expenses, Vendors, Live stream, Photos, Organizers. Below a line: Settings. Bottom: round initials "RS", "Riya Sharma", "OWNER". The active item has a stone background, burgundy text and a 3 px burgundy bar on the left |
| Header | "Namaste, Riya", **Riya & Arjun** (serif, 48 px), "27 February 2027 · Patna". On the right: a "90 · DAYS TO GO · Until main wedding" box, a chip "Next: Tilak in 35 days", and a burgundy **+ Add ▾** button with a menu (New event, Family, Task, Expense) |
| Setup card | "Almost ready", "5 of 6 done", a teal bar at 83%, a "Send to 22 families" button, then six pills (done ones with a teal tick) |
| Upcoming events | "Upcoming events", "4 SCHEDULED", "View all events →", left and right arrows. Four cards: date block (03 JAN), name, "11:00 AM · in 35 days", venue (or a "Needs venue" badge), a three-part bar (Yes teal, No slate, Pending light), "38 people coming" and "40 families" |
| Replies (5 of 12 columns) | Donut (all replied, some replied), "61 of 142" in the middle, legend with counts, "People confirmed 214 of 560", Bride side and Groom side bars, the last reply line "SF Sharma Family said Yes to Haldi · 2 hours ago", "81 families still need to reply" and a "Remind 81 families" button |
| Tasks (7 of 12 columns) | Chips "To do 8", "In progress 4", red "Overdue 3". Five rows: checkbox, title, owner initial and name, "3 days late" in red or "in 2 days", event tag. "View all tasks →" |
| Budget | "Add expense" button. Total, Spent, Left. A bar with "28% used". "Top spending categories" with four bars. "View expenses" |
| Invitations | Four-part bar (Sent, Not sent, Failed, No email) with a legend. A stone box "98 families have opened their link" with a bar and "88% of sent invitations opened". "Next automatic reminder: 2 Dec, 9:00 AM · 81 families". "6 families have no email · Copy WhatsApp message". "Send to 22 families" and "View history" |
| Three tiles | Vendors "6 booked of 9", "₹6,50,000 agreed". Photos "No photos yet", "0 of 1,000 uploaded", "Uploads open", "Show QR code". Live stream "Not set up", a short help line, "Add link" |

**Design mapping (same way as the landing page and auth screens):** Google's Material Symbols become `lucide-react` icons.
The design's colours map to our tokens: primary → `burgundy`, secondary → `teal`, "some replied" → `teal-soft`,
the slate "No" segment and grey texts → `ink-secondary`, light track → `stone-muted`, stone box → `stone-frame`, red → `error`.
No new colour tokens are needed. The couple names use our serif `font-display` (Fraunces), not Newsreader, because that is our heading font.
The sidebar logo reuses the existing `Logo` component.

### Build part 1: the shell

1. `client/src/lib/useReducedMotion.ts`: **moved** from `features/landing/hooks/` so the landing page and the dashboard share it
   (one module should not import another module's files). The landing page import is updated.
2. `client/src/lib/devWedding.ts`: the development-only switch (section 4). `isDevWeddingOn()` and `DEV_WEDDING`.
3. `client/src/features/auth/hooks/useWedding.ts`: returns `me.wedding`, or in development with the switch on, the fake wedding.
   This is the **one** place that knows about the switch.
4. `client/src/routes/guards/RequireWedding.tsx`: uses `useWedding()` instead of `me.wedding`. Nothing else changes in the guards.
5. `client/src/components/Menu.tsx`: a small drop-down menu (button with `aria-expanded`, a list of links, closes on Escape,
   on a click outside and after a choice, arrow keys move between items). Used by **+ Add**. No new package.
6. `client/src/routes/shell/navItems.ts`: the menu list (path, translation key, icon) in one place.
7. `client/src/routes/shell/Sidebar.tsx`: logo, menu (React Router `NavLink`, Dashboard uses `end` so it is active only on `/app`,
   Events stays active on `/app/events/:id`), Settings, and `UserRow`.
8. `client/src/routes/shell/UserRow.tsx`: initials (first letters of the first two words of the name), name, role ("Owner" or "Organizer"),
   and a Log out icon button (question 3). Uses the existing `useLogout`. Shows a small error line if log out fails.
9. `client/src/routes/shell/AppShell.tsx`: the layout route. Sidebar on the left, `<main>` with the page on the right (`<Outlet />`),
   a "Skip to content" link. Desktop (1024 px and wider): fixed 256 px sidebar. Below 1024 px: a thin top bar with the logo and a
   menu button that opens the sidebar as a panel over the page (question 2). The panel closes on Escape, on a link click and on the backdrop.
   In development with the switch on, a small amber "Dev data" badge sits at the bottom of the sidebar.
10. `client/src/routes/PlaceholderPage.tsx`: inside the shell it shows only the page name card. The `account` prop and `AccountBar`
    stay **only** for `/app/setup`, which has no shell (question 5).
11. `client/src/routes/router.tsx`: member pages become children of `AppShell`:
    `RequireAuth → RequireWedding → AppShell → (/app = Dashboard, every other member page = placeholder)`.
    The Dashboard is loaded only when opened (React Router `lazy`), as architecture 13.1 asks.
12. `client/src/locales/en/translation.json`: `shell.*` texts (menu names, "Skip to content", "Open menu", "Close menu", "Log out", roles, "Dev data").

*Check point: after part 1, every member page shows the shell, the menu works, Log out works, and `/app` still shows a placeholder.*

### Build part 2: the dashboard

13. `shared/src/api-types.ts`: the `Dashboard` type from API section 6, plus the small additions the design needs (question 1),
    and the `Task` type from API 13.2 (the dashboard's `next` tasks use it).
14. `client/src/lib/format.ts`: `formatRupees` (₹15,00,000 with `en-IN`), `formatLongDate` (27 February 2027), `formatShortDate`
    (2 Dec), `formatTime` (11:00 AM), `daysFromToday(date)` counted in India time. Small pure functions so they can be tested.
15. `client/src/features/dashboard/dummy/dashboardFixtures.ts`: `buildDummyDashboard(state, today)` returns a `Dashboard` for each state
    (section 3). Dates are worked out from `today`, so "90 days to go" and "wedding day" stay true whatever day you open it.
16. `client/src/features/dashboard/api.ts`: `getDashboard()`. Today it waits about 600 ms and returns the dummy data.
    Later it becomes `apiFetch<Dashboard>('/api/dashboard')`.
17. `client/src/features/dashboard/hooks/useDashboard.ts`: `useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })`.
18. `client/src/features/dashboard/hooks/useCountUp.ts`: counts from the old number to the new one in about 600 ms with
    `requestAnimationFrame`. With reduce motion it returns the final number at once.
19. Small parts in `client/src/features/dashboard/components/ui/`:
    - `DashCard.tsx`: the white card (14 px corners, light border, small shadow). With `to`, the whole card is a link
      (a "stretched link" on the card title, so buttons inside the card still work) and it lifts 2 px with a bigger shadow on hover.
    - `CountUp.tsx`: shows the animated number to the eye and the final number to screen readers.
    - `Bar.tsx` (one value) and `SegmentBar.tsx` (several parts). They grow from 0 with a CSS `scaleX` transition when they first appear.
    - `Donut.tsx`: plain SVG circles with `stroke-dasharray`, drawn in on first view.
    - `CardLink.tsx`: the "View all … →" link.
20. Widgets in `client/src/features/dashboard/components/`, in page order:
    `DashboardHeader` (with `DaysToGo`, `NextChip`, `AddMenu`), `SetupChecklist`, `UpcomingEvents` (with `EventCard`),
    `RepliesCard`, `TasksCard`, `BudgetCard`, `InvitationsCard`, `VendorsTile`, `PhotosTile`, `LiveTile`.
    Each widget gets its slice of `Dashboard` as props and has its own empty state. No widget fetches data.
21. `client/src/features/dashboard/components/DashboardSkeleton.tsx`: grey blocks in the same layout, softly pulsing (`motion-safe:`),
    with `role="status"` and "Loading your dashboard" for screen readers.
22. `client/src/features/dashboard/DashboardPage.tsx`: calls `useDashboard()`. Loading → skeleton, error → error card with **Try again**,
    data → the widgets in a 1120 px column. Uses `me.user.name` for "Namaste, Riya" and the role.
23. `client/src/locales/en/translation.json`: `dashboard.*` texts, using i18next plurals ("1 family", "22 families").
24. Tests (section 7).
25. `docs/decisions.md`: a new section (the rows are listed in section 9, last row).

**Upcoming event cards.** The row shows 4 cards. If there are more upcoming events, the arrows scroll the row by one card
(CSS scroll snap, arrows disabled at each end). With 4 or fewer, the arrows are hidden.

**Where each card goes**

| Card or button | Goes to |
| --- | --- |
| Event card | `/app/events/:id` |
| View all events, Next chip | `/app/events` |
| Replies card, Remind N families | `/app/guests` (later with a "no reply" filter) |
| Tasks card, View all tasks, a task row | `/app/tasks` |
| Budget card, Add expense, View expenses | `/app/expenses` |
| Invitations card, Send to N families, View history, Copy WhatsApp message | `/app/invitations` |
| Setup checklist pills | Add events → `/app/events`, Add guests → `/app/guests`, Send invitations → `/app/invitations`, Pick a theme / Publish website → `/app/settings`, Set budget → `/app/expenses` |
| Vendors, Photos (Show QR code), Live stream (Add link) | `/app/vendors`, `/app/photos`, `/app/live` |
| + Add menu | New event → `/app/events`, Family → `/app/guests`, Task → `/app/tasks`, Expense → `/app/expenses` |

---

## 3. The dummy data and the hook

**The type.** `Dashboard` is added to `shared/src/api-types.ts` exactly as in API section 6, so the real endpoint will use the same type.
The Stitch screen shows a few things that type does not have. Question 1 asks whether to add them. My recommended additions:

| Added field | Used for |
| --- | --- |
| `wedding.city` | "27 February 2027 · Patna" |
| `events.upcoming[].replies: { yes; no; pending }` (families) and `needsDetails: boolean` | The three-part bar on each event card, and the "Needs venue" badge (PRD EVT-4) |
| `guests.bySide.bride.familiesReplied` (and groom) | "Bride side 30 of 64" |
| `guests.lastReply?: { familyName; eventName; answer; at }` | "Sharma Family said Yes to Haldi · 2 hours ago" |
| `tasks.todo`, `tasks.inProgress` | "To do 8", "In progress 4" (`pending` stays, it is their sum) |
| `tasks.next[]` items also carry `eventName?` | The event tag on each task row (a `Task` has only `eventId`) |
| `expenses.topCategories: { category; amount }[]` (up to 4) | "Top spending categories" |
| `invitations.opened`, `invitations.nextReminder?: { at; families }` | "98 families have opened their link", "Next automatic reminder" |
| `vendors.bookedAmount` | "₹6,50,000 agreed" |
| `live.total` | Tells "Not set up" (no streams) apart from "Set up, hidden from guests" |

**The states the dummy can build** (`buildDummyDashboard(state, today)`):

| State | What it holds |
| --- | --- |
| `normal` (default) | The Stitch numbers: wedding 90 days away, 142 families, 6 upcoming events (4 visible, arrows work), 3 overdue tasks, 28% of budget, 0 photos, no live stream |
| `empty` | A new wedding: no events, no guests, no tasks, no budget, checklist "1 of 6 done" (theme is picked by default) |
| `weddingDay` | Today is the wedding day: header "Wedding day", today's event in the Next chip, a live stream visible, 240 photos |
| `after` | The wedding was 10 days ago: header "Wedding completed", no upcoming events, checklist hidden |
| `overBudget` | Spent more than the total: the bar and numbers turn red with "₹65,000 over budget" |

The numbers inside one state agree with each other (for example 61 + 18 + 63 = 142 families, and "Remind 81" = 18 + 63).

**The hook.**
```
useDashboard() → useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
getDashboard() today:  wait ~600 ms, then buildDummyDashboard(devState(), today)
getDashboard() later:  apiFetch<Dashboard>('/api/dashboard')
```
The screen only ever reads `useDashboard()`. Swapping the inside of `getDashboard` (and adding the 30-second refresh from architecture 13.2)
is the whole change later. The dummy files are then deleted.

---

## 4. Development-only access

**The problem.** `RequireWedding` sends anyone without a wedding to `/app/setup`, and nobody has a wedding yet.

**Options**

| Option | How | Good | Bad |
| --- | --- | --- | --- |
| **A. Dev switch in one hook (recommended)** | In development only, opening `/app?devWedding=on` stores a flag in `sessionStorage` (this tab only). `useWedding()` then returns a fake wedding (Riya and Arjun, role owner). `RequireWedding` and the shell read `useWedding()`. `?devWedding=off` turns it off | The real routes and the real shell are used, so every menu link works. One small file holds the switch. You still have to log in | The guard has one extra line |
| B. A separate route `/app/dev/dashboard` | A route that exists only in development, without `RequireWedding` | The guard is not touched | Menu links lead to real pages, which still send you to `/app/setup`. The shell cannot be tried properly |
| C. A fake `wedding` in the `Me` answer from the server | A development-only setting on the server | Closest to real life | Changes the backend, which is out of scope |

**How option A stays out of production**
- The check is `import.meta.env.DEV && sessionStorage.getItem('mmm.devWedding') === 'on'`. In `npm run build`, Vite replaces
  `import.meta.env.DEV` with `false`, so the whole branch, the fake wedding and the dev state switch are removed from the built files.
- Even if they were not removed, the flag is ignored when `DEV` is false (a test checks this with `vi.stubEnv`).
- The server knows nothing about it. Any real API call still answers as for a user with no wedding.
- A "done" check: after `npm run build`, searching `client/dist` for `devWedding` finds nothing.

**Choosing a dashboard state (also development only).** `/app?dashState=empty` (or `weddingDay`, `after`, `overBudget`, `loading`, `error`)
is stored the same way. `loading` never finishes and `error` always fails, so those screens can be looked at calmly.
Without it you get `normal`.

---

## 5. The states

| State | What you see | Cost |
| --- | --- | --- |
| Normal | The Stitch screen | — |
| Loading | Skeleton in the same layout, gentle pulse (still with reduce motion) | Included |
| Error | One card: "We couldn't load your dashboard." and **Try again**. The shell stays | Included (PRD GEN-3) |
| New empty wedding | Checklist shows the next steps. Each widget shows a friendly next step: events "Add your first event or use the Mithila template", replies "Add families to see replies", tasks "No tasks yet", budget "Set a total budget" (PRD 7.4), invitations "Add families first", vendors "Add your first vendor" | Included (PRD 7.4 asks for it) |
| Wedding day | Header shows "Wedding day" instead of days to go, Next chip shows today's event, live tile "Live now for guests" | Included, cheap |
| After the wedding | "Wedding completed", events "All events are done", checklist hidden | Included, cheap |
| Over budget | Spent and the bar in red with "₹65,000 over budget" (PRD EXP-3), with text, not only colour | Included, cheap |
| Overdue tasks | "Overdue 3" chip in red and "3 days late" rows | Part of normal |
| Checklist all done | The checklist card is not shown (PRD 7.4) | Part of `after` |
| Photos paused, near the limit (900+) | Tile text "Uploads paused" or "Almost full" | Small. I would add "paused" only; the 900 warning belongs to the Photos feature |

All states use text as well as colour (PRD GEN-7).

**Motion.** Numbers count up the first time data shows (and from old to new if data changes). Bars grow from zero, the donut draws in,
cards lift 2 px on hover. With "reduce motion" on: no count-up, no growing, no lift; the final values show at once.
The skeleton pulse uses `motion-safe:` so it also stops.

---

## 6. New packages

**None.** Icons come from `lucide-react` (already installed). Charts are plain SVG and CSS. The menu and the sidebar panel are small own components.
Count-up uses `requestAnimationFrame`.

---

## 7. Tests to write (few)

| File | What it checks |
| --- | --- |
| `client/src/lib/format.test.ts` | ₹15,00,000 and ₹4,20,000 grouping; 27 February 2027; 11:00 AM; days from today in India time (including "0" on the day) |
| `client/src/features/dashboard/DashboardPage.test.tsx` | With the `normal` dummy: couple names, "61" replied, "Overdue 3", the Tasks card links to `/app/tasks`. Skeleton while loading. `empty` shows "Set a total budget". `after` shows "Wedding completed". `overBudget` shows the overspend text. (Reduce motion is turned on in the test so numbers show their final value) |
| `client/src/routes/shell/AppShell.test.tsx` | All 12 links go to the right addresses; Dashboard is marked current on `/app` and not on `/app/events`; the user row shows initials, name and role; Log out calls the log out API |
| `client/src/routes/guards/guards.test.tsx` (update) | A user **with** a wedding on `/app` sees the shell. The dev switch is ignored when `DEV` is false (user goes to `/app/setup`), and works when `DEV` is true |

`jsdom` has no `matchMedia` and no `IntersectionObserver`; the test setup gets small stand-ins for them.
All four checks (`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`) must pass.

---

## 8. "Done" checklist (by hand in the browser)

Run `npm run dev`, open `http://localhost:5173`, log in.

**Shell**
- [ ] Without the switch, `/app` still sends you to `/app/setup`, which shows "Logged in as …" and Log out (no shell).
- [ ] Open `/app?devWedding=on`: the shell and the dashboard appear, with a small "Dev data" badge in the sidebar.
- [ ] Every menu item opens its placeholder page inside the shell, and only that item is highlighted. Events stays highlighted on `/app/events/123`.
- [ ] The user row shows your initials, your name and "Owner". The Log out button logs you out and lands on Log in.
- [ ] Tab through the page: a "Skip to content" link comes first, every menu item and button shows a focus ring.
- [ ] At 900 px wide: no sidebar, a top bar with a menu button. The menu opens over the page and closes with Escape, the backdrop and a link.
- [ ] `/app?devWedding=off`: back to `/app/setup`.

**Dashboard (switch on)**
- [ ] At 1440 px wide, the page matches the Stitch screen: header, checklist, 4 event cards, Replies and Tasks side by side,
      Budget and Invitations side by side, three tiles.
- [ ] On first load you see the skeleton briefly, then numbers count up and bars fill.
- [ ] Turn on "reduce motion" (Windows: Settings → Accessibility → Visual effects → Animation effects off) and reload: no count-up, no growing bars, no lift.
- [ ] Hovering a card lifts it a little. Clicking a card or its link opens the right page (table in section 2).
- [ ] **+ Add** opens a menu; Escape closes it; arrow keys move; each item opens the right page.
- [ ] The event arrows scroll the row and are disabled at the ends.
- [ ] `?dashState=empty`, `weddingDay`, `after`, `overBudget`, `loading`, `error`: each looks as described in section 5. **Try again** on the error card retries.
- [ ] Numbers use Indian grouping (₹15,00,000).

**Production check**
- [ ] `npm run build`, then search `client/dist` for `devWedding` and `dashState`: nothing found.
- [ ] `npm start` (with `BASE_URL=http://localhost:3000`), log in, open `/app?devWedding=on`: you go to `/app/setup`.

**Checks:** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` all pass.

---

## 9. Risks

| Risk | What could happen | What we do |
| --- | --- | --- |
| The design needs fields the API type does not have | The real endpoint later cannot fill the screen | Question 1. Agree the fields now and update API section 6 (with your OK) |
| The dev switch leaks into production | Someone opens the planning app without a wedding | Checked by `import.meta.env.DEV` (removed at build), a test, and a search of the build |
| Dummy data looks real | Someone thinks numbers are live | The "Dev data" badge; the switch is development only |
| Count-up hurts screen readers | Numbers read out while changing | The animated number is hidden from screen readers; the final number is in hidden text |
| Whole-card links and buttons inside cards | Nested links are invalid HTML and break clicks | Stretched-link pattern: the card title is the link, buttons sit above it |
| The design uses 13 and 14 px text | Small on phones | Fine on desktop. Phone polish (16 px) comes later, as agreed |
| Dashboard order differs from PRD 7.4 | PRD lists invitations before tasks | We follow the Stitch screen on desktop. The PRD phone order applies when phones are done |
| Moving `useReducedMotion` | The landing page breaks | Only an import path changes; the landing page is checked by `typecheck` and the browser |
| `decisions.md` rows to add | — | Dev switch and dev states; added `Dashboard` fields (question 1); Fraunces instead of Newsreader; colour mapping with no new tokens; sidebar below 1024 px (question 2); Log out in the user row (question 3); dashboard buttons only navigate (question 4); `AccountBar` kept on `/app/setup` (question 5); full rupee amounts instead of the short form (question 6); task rows not tickable yet (question 7); `useReducedMotion` moved to `lib` |

---

## 10. Questions for you (each with my recommendation)

1. **Extra fields in the `Dashboard` type.** The Stitch screen shows things the API type in section 6 does not have (table in section 3:
   city, per-event replies and "needs details", replies per side, the last reply, to do / in progress counts, the task's event name,
   top spending categories, links opened, next reminder, booked vendor amount, number of streams).
   **Recommended:** add them to the shared type now, and let me update API section 6 to match (CLAUDE.md says I must ask before
   editing it). Alternative: keep the type exactly as written and drop those parts of the design.
2. **Sidebar below 1024 px.** **Recommended:** a top bar with a menu button that opens the full sidebar over the page.
   Alternative: a narrow 64 px icon-only rail that is always visible (needs tooltips, harder for people who don't know the icons).
3. **Where Log out goes in the user row.** The design shows no Log out. **Recommended:** a small Log out icon button at the right of the user row,
   with a label for screen readers and a tooltip. Alternative: clicking the user row opens a small menu with "Account" and "Log out".
4. **Action buttons** ("Send to 22 families", "Remind 81 families", "Copy WhatsApp message", "Show QR code", "Add link", "Add expense").
   **Recommended:** each one only opens its page for now; the real actions come with their features. Alternative: show them disabled with "Coming soon".
5. **`/app/setup` has no shell.** It is the only page a logged-in user without a wedding can see, and it needs a way to log out.
   **Recommended:** keep the temporary "Logged in as" and Log out there until the wedding setup screen is built; remove it from all member pages.
6. **Money format.** PRD EXP-6 says the dashboard also uses the short form (₹4.2L); the design shows full amounts (₹4,20,000).
   **Recommended:** full amounts as in the design, because they fit. Alternative: short form on the dashboard.
7. **Task checkboxes.** The design has a checkbox on each task row, but there is no tasks API yet.
   **Recommended:** show a plain status circle (not a checkbox) and make the row open `/app/tasks`; real ticking comes with the tasks feature.
   Alternative: a checkbox that ticks on screen only and forgets on reload.
8. **Dev switch.** **Recommended:** option A in section 4 (`?devWedding=on`, development only). Alternatives: B or C in section 4.

---

## Verification (how I will prove it works when building)

Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` and report the real results, then search the build for the dev switch.
You then go through the checklist in section 8.

# Make My Marriage – Product Requirements Document

*Version 1.1 draft · 21 November 2026 · Author: Product owner (solo builder) · Status: Ready for review*

Working name: **Make My Marriage**. Example domain: `makemymarriage.com`. Version 1.1 puts every feature requested so far into Version 1. Only vendor discovery, Hindi and a few advanced items move to Version 2 and later. How the work is split inside Version 1 is left to the product owner and is not part of this document.

## 1. Overview

Make My Marriage is a web application for planning an Indian wedding. The bride, the groom and their family organizers manage events, guests, invitations, RSVPs, tasks, expenses and vendors in one place. Every guest family receives one private link that opens a themed wedding website on their phone, with no login and no app to install.

The application works in desktop and mobile browsers. The planning app for the couple and organizers is fully responsive. The guest link is designed for phones first.

The first release targets North Indian weddings and ships a Mithila event template. The design is meant to extend to the whole country later.

**Version 1 modules**

1. Account and wedding setup
2. Organizers (family members who co-plan)
3. Events with schedule, and a Mithila starter template
4. Guest families with event-level invitations
5. Personal links, email invitations and a digital invitation card
6. RSVP with automatic and manual email reminders
7. Tasks
8. Expenses with one total budget
9. Vendor list
10. Themed wedding website, visible only to invited guests
11. YouTube live stream
12. Private photo collection through links and QR codes
13. Dashboard

## 2. Problem statement

An Indian wedding has many functions (Tilak, Haldi, Mehndi, Baraat, Varmala and more). They often happen in different villages or cities, and each function has its own guest list. Families coordinate through WhatsApp groups, notebooks and Excel sheets, so:

- nobody is sure which guest is invited to which function
- nobody knows who has replied or how many people are coming to each function
- venue, time and map details are repeated again and again in chats
- tasks, vendors and expenses are spread across many people
- wedding photos end up scattered across many phones

Existing wedding apps assume a single-day Western wedding. They do not model families, bride and groom sides, or many functions with different guest lists.

## 3. Vision, goals and non-goals

**Vision.** One dashboard for the family and one link for every guest.

| # | Goal | How we will know |
| --- | --- | --- |
| G1 | A couple sets up a wedding and its events in under 15 minutes using the Mithila template | Timed test with 5 people |
| G2 | A family is added, invited to events and given a link in under 1 minute | Timed test |
| G3 | A guest opens the link on a phone and sends an RSVP in under 1 minute | Timed test, including older guests |
| G4 | The couple always knows who is coming to which event | Dashboard counts match the guest list in every test |
| G5 | Family members can help without sharing one login | An invited organizer is active within 5 minutes |
| G6 | Guests can share photos without creating an account | Photo uploaded within 3 taps of opening the link |
| G7 | The planning app is as usable on a phone as on a laptop | Every planning screen passes a 360 px wide check |

**Non-goals for Version 1**

- WhatsApp or SMS sending. Links and messages are copied and pasted by the user. Only email is sent by the app
- Vendor discovery or a vendor directory
- Hindi or any language other than English
- Payments, vendor payment tracking, per-category budget limits, bride-versus-groom expense split
- Importing guests from Excel or phone contacts
- Accommodation, travel, meals, gifts and shagun, seating charts
- Video uploads and ZIP download of albums
- Custom domains and a drag-and-drop website builder
- A native mobile app. The web app is responsive and can be added to a phone home screen later

**Nature of the project.** A personal learning project with no budget, built by one person, but built like a real product so it can be monetized later. Every limit in this document (photo count, email volume) is a setting that can change when real money is available.

## 4. Platforms and responsiveness

The product has two surfaces with different design rules.

| Surface | Who | Login | Devices | Design rule |
| --- | --- | --- | --- | --- |
| Planning app | Owners, organizers | Yes | Desktop, tablet, phone | Fully responsive. Every feature works on every screen size |
| Guest page (personal link and photo link) | Guests | No | Phones first | Mobile-first. No separate desktop layout. On a large screen it appears as one centered column about 480 px wide |
| Public pages (landing, sign up, log in, invalid link) | Everyone | No | All | Responsive |

**Breakpoints for the planning app**

| Name | Width | Layout |
| --- | --- | --- |
| Phone | up to 599 px | One column. Bottom navigation bar (Home, Events, Guests, Tasks, More). Lists shown as cards. Add and edit forms open as full-screen sheets |
| Tablet | 600 to 1023 px | Collapsible side menu. Two-column forms. Lists as cards or compact tables |
| Desktop | 1024 px and above | Fixed side menu. Data tables with sortable columns. Add and edit in a side panel |

**Rules for every screen**

- Touch targets are at least 44 by 44 px. Guest page buttons are at least 48 px tall.
- Body text is at least 16 px on phones. Nothing needs pinch-zoom or sideways scrolling.
- Data tables become stacked cards on phones. Data is re-arranged, never hidden.
- Fields use the right phone keyboard (email, phone, number, date, time) and the device’s native date and time picker.
- Forms keep what was typed if the connection drops, and show clear saving, saved and error states.
- Supported browsers: latest two versions of Chrome, Safari (including iOS Safari), Firefox and Edge. Android Chrome and iOS Safari are the priority for the guest page.
- Install to home screen (PWA) for the planning app is a P2 item.

## 5. Users, roles and permissions

| Role | Login | How they get access | Summary |
| --- | --- | --- | --- |
| **Owner** | Yes | Signs up and creates the wedding. A wedding has one or two owners (the bride and the groom) | Full control, including organizers, website address and deleting the wedding |
| **Organizer** | Yes | Invited by an owner through email. Usually a parent, sibling or relative | Sees everything. Adds and edits everything except organizers, the website address and deleting the wedding |
| **Guest** | No | Receives a personal link, or the photo link or QR code | Sees only their own events. Sends RSVPs, uploads and views photos, watches the live stream |

**Personas**

- **Riya (bride, 26).** Comfortable with apps. Wants one clean place and shares links on WhatsApp.
- **Arjun’s father (organizer, 55).** Adds guests from the groom’s side, ticks which functions each family is invited to, and checks who has replied. Uses a phone more than a laptop.
- **Sharma uncle (guest, 58).** Uses WhatsApp on a phone and may have a weak connection. Needs large text, big buttons and no login.

**Permission matrix**

| Capability | Owner | Organizer | Guest |
| --- | --- | --- | --- |
| Create the wedding. Edit details, welcome message, story and theme | Yes | Details, story and theme only | No |
| Change the website address. Publish or unpublish the website | Yes | No | No |
| Add or remove organizers. Add the second owner | Yes | No | No |
| Delete the wedding and its data | Yes | No | No |
| See all data, including budget, vendors and guest contact details | Yes | Yes | No |
| Add, edit, delete events and schedules | Yes | Yes | No |
| Add, edit, delete guest families and their event invitations | Yes | Yes | No |
| Send invitation emails and reminders. Copy links | Yes | Yes | No |
| Create, download and share the digital invitation card | Yes | Yes | No |
| Add, edit, delete tasks, expenses and vendors. Set the total budget | Yes | Yes | No |
| Manage live stream links | Yes | Yes | No |
| Delete photos. Reset the photo link and QR code. Pause uploads | Yes | Yes | No |
| Open own personal link, see invited events, send and change RSVPs | No | No | Yes |
| Upload, view and download photos. Watch the live stream | Yes | Yes | Yes |

Guests never see other families, the budget, tasks or vendors.

## 6. Scope by version

| Module | Version 1 | Version 2 | Later |
| --- | --- | --- | --- |
| Account | Email and password, reset, email verification | Login with Google |  |
| Wedding setup | Names, date, city, welcome message, story, theme, website address | RSVP deadline that locks replies | Custom domains |
| Organizers | Invite by email, owner and organizer roles | Finer permissions (for example, hide budget) |  |
| Events | Events, schedule, Mithila template | More regional templates (Bhojpuri, Punjabi, Gujarati and others) |  |
| Guests | Families, sides, event-level invites, search, filters, bulk actions | Import from Excel or phone contacts | Accommodation, travel, meals, gifts and shagun, seating chart |
| Invitations | Personal link, email, copy link, digital invitation card | WhatsApp and SMS sending, card personalized per family |  |
| RSVP | Yes or No per event with headcount, automatic and manual email reminders | Guest note to the couple, meal preferences |  |
| Tasks | List with owner, status, due date | Kanban board, checklists, notifications for non-registered owners |  |
| Expenses | One total budget, expense list, summaries | Category budgets, bride-versus-groom split, receipts |  |
| Vendors | Your own vendor list | **Vendor discovery**, starting with one city | Vendor payments (advance and balance) |
| Website | Guest page with 3 themes | More themes | Drag-and-drop builder |
| Live stream | YouTube embed | Other platforms |  |
| Photos | Albums per event, QR upload, 1,000 photos, kept 1 year | Videos, ZIP download |  |
| Language | English | Hindi | More languages |

## 7. Functional requirements (Version 1)

Priority key: **P0** = must have, **P1** = should have, **P2** = nice to have. Every requirement below is part of Version 1. P1 and P2 mark what to drop first if time runs short. All screens follow the responsive rules in section 4.

### 7.1 Authentication and account (AUTH)

| ID | Requirement | Priority |
| --- | --- | --- |
| AUTH-1 | Sign up with name, email and password | P0 |
| AUTH-2 | Email is unique and not case-sensitive | P0 |
| AUTH-3 | Password has at least 8 characters with a letter and a number. A strength hint is shown. Passwords are stored hashed with a modern algorithm | P0 |
| AUTH-4 | Log in and log out. The session lasts 30 days on the same device unless the user logs out | P0 |
| AUTH-5 | Forgot password sends a single-use link valid for 60 minutes | P0 |
| AUTH-6 | After 5 failed logins in 15 minutes, further attempts are blocked for 15 minutes with a clear message | P1 |
| AUTH-7 | Email verification link after sign up. Unverified users can use the app but cannot send guest emails until verified | P1 |
| AUTH-8 | Account page: change name, change password, log out of all devices | P1 |
| AUTH-9 | After login: no wedding yet goes to wedding setup. Owner or organizer of a wedding goes to that dashboard | P0 |
| AUTH-10 | One user belongs to one wedding in Version 1 | P0 |
| AUTH-11 | An organizer can leave the wedding. An owner can delete the wedding after typing its name | P1 |

### 7.2 Wedding setup and settings (WED)

| Field | Required | Rules |
| --- | --- | --- |
| Bride name | Yes | 1 to 60 characters |
| Groom name | Yes | 1 to 60 characters |
| Wedding date | Yes | The main wedding day. A past date is allowed with a warning |
| City | Yes | 1 to 80 characters |
| Welcome message | No | Up to 500 characters. Shown on the guest page |
| Our story | No | Up to 1,000 characters. Shown on the guest page |
| Tagline | No | Up to 80 characters, for example “Together with their families”. Used on the guest page and the digital card |
| Theme | Yes | One of 3 themes. Default Traditional Indian |
| Website address | Yes | Generated from names and date, editable. See section 9 |
| Reply-to email | Yes | Defaults to the signup email. Guests can reply to invitation emails at this address |
| Website status | Yes | Draft or Published. Default Draft |
| Time zone | Fixed | India Standard Time in Version 1 |

| ID | Requirement | Priority |
| --- | --- | --- |
| WED-1 | First-time setup is a short guided form with the required fields, then lands on the dashboard | P0 |
| WED-2 | The website address is suggested automatically as the user types names and date, for example `riya-arjun-27feb` | P0 |
| WED-3 | If an address is taken, show a message and suggest the same address with `-2`, `-3` | P0 |
| WED-4 | Changing the wedding date does not change the address. Changing the address warns that old links stop working, unless redirects are kept (P1) | P0 |
| WED-5 | Theme can be changed any time with a live preview. The change applies at once to all guest pages and the digital card | P0 |
| WED-6 | **Publish.** While the website is Draft, personal links show a friendly “not live yet” page. Owners can publish and unpublish | P0 |
| WED-7 | **Preview as guest.** Owners and organizers can open the guest page as any family without changing its data | P0 |
| WED-8 | Publishing checks that at least one event exists, and warns if none do | P1 |
| WED-9 | All details are editable on a Settings screen. Names accept Hindi (Unicode) text | P0 |
| WED-10 | The couple sets the reminder schedule on the same Settings screen (see 7.9) | P0 |

### 7.3 Organizers (ORG)

| ID | Requirement | Priority |
| --- | --- | --- |
| ORG-1 | An owner invites an organizer with name and email. Up to 10 organizers per wedding | P0 |
| ORG-2 | The invitation email has a link valid for 7 days. Opening it asks the person to sign up or log in, then adds them as an organizer. The link itself proves the invitation, so the signup email may differ | P0 |
| ORG-3 | Invite status: Pending, Active, Expired, Removed. An owner can resend or cancel a pending invite | P0 |
| ORG-4 | An owner removes an organizer. Access ends immediately. Things they created stay | P0 |
| ORG-5 | An owner can invite the partner as a second owner (up to 2 owners) | P0 |
| ORG-6 | Organizers cannot add or remove organizers or owners, change the website address, publish, or delete the wedding. They can see the list of people with access | P0 |
| ORG-7 | An owner cannot be removed. The last owner cannot leave without deleting the wedding | P0 |
| ORG-8 | An email that already belongs to a user in another wedding is refused with a clear message | P0 |
| ORG-9 | Every event, family, task, expense and vendor shows added by, and last edited by, with the person’s name | P1 |
| ORG-10 | An optional relationship label for each organizer (for example Father, Mother, Brother) shown in lists | P2 |

### 7.4 Dashboard (DASH)

| Widget | Content | Priority |
| --- | --- | --- |
| Header | Couple names, wedding date, days left. On the day: “Wedding day”. Afterwards: “Wedding completed” | P0 |
| Setup checklist | Add events, add guests, send invitations, pick theme, publish website, set budget. Ticks itself and disappears when all are done | P1 |
| Events | Number of events. Upcoming events in date order, each with venue, families invited and people confirmed | P0 |
| Guests | Families and people invited. Families with all replies, some replies, no replies. People confirmed | P0 |
| Invitations | Emails sent, not sent, families without an email | P0 |
| Tasks | Pending, overdue, due this week. The next 5 tasks by due date | P0 |
| Expenses | Total budget, spent, remaining, a progress bar. A prompt to set a budget if none | P0 |
| Vendors | Number of vendors and how many are Booked | P1 |
| Photos | Photos uploaded out of 1,000, uploads open or paused | P1 |
| Live stream | Whether a stream is visible to guests | P1 |
| Quick actions | Add event, add family, add task, add expense, copy website address, send reminders | P0 |
| Recent activity | Last 10 changes by anyone, for example “Papa added the Jha family” | P2 |

Every widget links to its module. Empty widgets show a friendly next step. On phones, widgets stack in one column in this order: header, checklist, events, guests, tasks, expenses, the rest.

### 7.5 Events and schedule (EVT)

| Field | Required | Rules |
| --- | --- | --- |
| Name | Yes | Up to 60 characters |
| Date | Yes | Date |
| Start time | Yes | Time, 12-hour display |
| End time | No | Must be after the start time |
| Venue name | No | Up to 100 characters |
| Address | No | Up to 300 characters |
| Map link | No | Must be a web address. Google Maps short links are accepted |
| Description | No | Up to 500 characters |
| Dress code | No | Up to 100 characters (P2) |

**Schedule item:** time (required), title (required, up to 80 characters), note (up to 200 characters). Up to 30 items per event, shown in time order.

| ID | Requirement | Priority |
| --- | --- | --- |
| EVT-1 | Add, edit and delete events. Up to 30 events per wedding | P0 |
| EVT-2 | Add, edit, delete and reorder schedule items | P0 |
| EVT-3 | The events list is in date and time order | P0 |
| EVT-4 | **Mithila starter template** creates the common events (section 10) with names and descriptions. Each gets the wedding date and a placeholder time and a “needs date and venue” badge until edited | P0 |
| EVT-5 | The template can be applied to an empty list, or added to existing events | P1 |
| EVT-6 | Duplicate an event to copy its details and schedule | P1 |
| EVT-7 | Deleting an event asks for confirmation and states how many families are invited and how many replies will be lost | P0 |
| EVT-8 | Event detail shows families invited, and counts of Yes, No, Pending and people confirmed, with the list of families under each | P0 |
| EVT-9 | Event guest list can be printed or saved as CSV (family, members, reply, people coming, phone) | P1 |
| EVT-10 | Events with a date before the wedding date are valid (for example Tilak). No event may be dated more than 12 months from the wedding date without a warning | P2 |

### 7.6 Guest families (GST)

One entry is one invitation unit, a family or household, and gets one personal link.

| Field | Required | Rules |
| --- | --- | --- |
| Family name | Yes | Up to 60 characters. Used in the greeting, for example “Sharma Family” |
| Greeting override | No | Up to 80 characters, for example “Sharma ji and family” |
| Side | Yes | Bride or Groom |
| Members | Yes | Whole number from 1 to 50. The most people who can be confirmed |
| Phone | No | Digits with country code. Default +91 |
| Email | No | Valid email address |
| Private note | No | Up to 300 characters. Never shown to guests |
| Events invited | No | Multi-select. One, some or all |
| Personal link | System | Created automatically |
| Invitation status | System | Not sent, Sent, Failed, No email |
| Added by | System | The user who added the family |

| ID | Requirement | Priority |
| --- | --- | --- |
| GST-1 | Add, edit and delete families. Up to 1,000 families per wedding | P0 |
| GST-2 | Choose events with checkboxes and a Select all control | P0 |
| GST-3 | Search by name, phone or email | P0 |
| GST-4 | Filters: side, event, reply status (all replied, some replied, no reply), invitation status | P0 |
| GST-5 | Sort by name, date added, members | P0 |
| GST-6 | The list shows family, side, members, invitation status and, per event, Yes with count, No, Pending or Not invited | P0 |
| GST-7 | Totals at the top: families, people, by side | P0 |
| GST-8 | **Bulk actions** on selected families: invite to an event, remove from an event, change side, send invitation, send reminder, delete | P0 |
| GST-9 | An **invitation grid** shows families down and events across, with a checkbox in each cell for quick changes | P1 |
| GST-10 | Warn on a possible duplicate (same phone or email) but allow saving | P1 |
| GST-11 | Deleting a family asks for confirmation. Their link stops working at once | P0 |
| GST-12 | A family may be invited to no events. Their page shows a greeting and a note that details will follow | P0 |
| GST-13 | An owner or organizer can record a reply on behalf of a family (for example, after a phone call). It is labelled “recorded by” and the person’s name | P1 |
| GST-14 | Export all families and replies as CSV | P1 |
| GST-15 | Lists load 50 families at a time with scrolling or paging | P0 |
| GST-16 | Duplicate family names are allowed. The list shows side and members to tell them apart | P0 |

### 7.7 Personal links and invitations (INV)

| ID | Requirement | Priority |
| --- | --- | --- |
| INV-1 | Each family has a unique, hard-to-guess personal link (section 9) | P0 |
| INV-2 | **Copy link** on every family. It also offers **Copy WhatsApp message**, a ready text such as “Namaste Sharma Family, Riya and Arjun are getting married on 27 Feb 2027. Open your personal invitation here: \[link\]” | P0 |
| INV-3 | The WhatsApp message text can be edited once for the wedding, with placeholders for family, names, date and link | P1 |
| INV-4 | On phones, a **Share** button opens the phone’s share sheet (WhatsApp, Messages and others) | P1 |
| INV-5 | **Regenerate link** replaces a family’s link and invalidates the old one, after confirmation | P1 |
| INV-6 | **Send invitation email** to one family, for families with an email address | P0 |
| INV-7 | **Send to all** emails every family that has an address and has not yet been sent one. A confirmation shows the number of emails and the number of families skipped for having no email | P0 |
| INV-8 | The invitation email uses the couple’s theme, names, date and the family’s events, a large button to open the personal link, and the digital card image if the couple enabled it | P0 |
| INV-9 | Send is blocked while the website is Draft, with a prompt to publish first | P0 |
| INV-10 | Preview an invitation email before sending, and send a test copy to yourself | P1 |
| INV-11 | Each family shows Not sent, Sent with date, or Failed with the reason. A failed or sent email can be sent again | P0 |
| INV-12 | If the daily email limit is reached, remaining emails are queued for the next day and the couple is told | P1 |
| INV-13 | Record when a guest first opens their link and show “Opened” in the list | P1 |
| INV-14 | A QR code for a single family’s link, for showing on another phone | P2 |

### 7.8 RSVP (RSVP)

**Rules**

1. A reply belongs to one family and one event.
2. States are Pending, Yes (with a count) and No.
3. For Yes, the count is from 1 up to the family’s member count. For No, the count is 0.
4. Guests can change a reply any number of times until that event’s date has passed.
5. After the event date, replies for it are locked and the guest sees “This event has taken place”.
6. If a family’s member count is lowered below an existing Yes count, the app asks the user to confirm and reduces the reply to the new count.
7. If an event is removed from a family’s invitation, its reply is deleted and the event leaves the guest page. If an event is added, it starts as Pending.
8. The last change time and who made it (guest or a named organizer) are stored.

| ID | Requirement | Priority |
| --- | --- | --- |
| RSVP-1 | For each invited event the guest taps Yes or No, and chooses how many people are coming | P0 |
| RSVP-2 | The people count control is a stepper with large buttons, limited to the family size | P0 |
| RSVP-3 | A saved confirmation appears after each change, for example “Thank you, your reply is saved” | P0 |
| RSVP-4 | Saving is quick and shows a clear error with retry if the connection fails | P0 |
| RSVP-5 | Replies show immediately on the dashboard, event detail and guest list | P0 |
| RSVP-6 | A **Reply all** shortcut on the guest page sets the same answer and count for every invited event | P1 |
| RSVP-7 | The couple sees the last reply time per family | P1 |
| RSVP-8 | The couple can optionally get an email when a family replies, or a daily summary | P2 |

### 7.9 Email reminders (REM)

| Setting | Default | Notes |
| --- | --- | --- |
| Automatic reminders | On | One switch for the whole wedding |
| First reminder | 7 days after the invitation email | 1 to 30 days |
| Repeat every | 7 days | 1 to 30 days |
| Maximum reminders per family | 3 | 1 to 5 |
| Stop | 3 days before the earliest event the family is invited to | Fixed |
| Send time | 9:00 AM India time | Fixed |

| ID | Requirement | Priority |
| --- | --- | --- |
| REM-1 | An automatic reminder goes only to a family that has an email, was sent an invitation, and still has at least one Pending event | P0 |
| REM-2 | A reminder lists only the Pending events and has a button to the personal link | P0 |
| REM-3 | No automatic reminders while the website is Draft or after the wedding date | P0 |
| REM-4 | **Send reminder** buttons work for one family, for selected families and for all pending families. A confirmation shows how many emails will go | P0 |
| REM-5 | A family cannot receive more than one manual reminder in 24 hours. The user is told | P1 |
| REM-6 | For families with no email, a **Copy WhatsApp reminder** button gives a ready text with the link | P0 |
| REM-7 | A reminder history shows date, family, automatic or manual, and status | P1 |
| REM-8 | Every guest email has a “Stop reminders” link that switches off reminders for that family | P1 |

### 7.10 Digital invitation card (CARD)

A designed card image the couple shares on WhatsApp with friends and family. The same card for everyone, with no personal link inside.

| Input | Source | Rules |
| --- | --- | --- |
| Design | One of 3 card designs matching the 3 themes | Defaults to the wedding theme, can be changed on its own |
| Names | Wedding names | Editable on the card only |
| Host lines | Typed | Up to 2 lines, 120 characters each, for example “With the blessings of …” |
| Tagline | Wedding tagline | Up to 80 characters |
| Date | Wedding date | Shown in a long format, for example 27 February 2027 |
| Events shown | Chosen from the events list | Up to 5. Each shows name, date, time and venue name |
| City or venue line | Wedding city | Editable |
| Footer note | Typed | Up to 100 characters. Default “Your personal invitation link will follow” |

| ID | Requirement | Priority |
| --- | --- | --- |
| CARD-1 | A card builder with a live preview that updates as fields change | P0 |
| CARD-2 | Output is a PNG image, 1080 by 1350 px (portrait 4:5), under about 1.5 MB | P0 |
| CARD-3 | **Download** saves the image. On phones, **Share** opens the share sheet so the card can go straight to WhatsApp | P0 |
| CARD-4 | The card uses the theme’s colours, fonts and border art | P0 |
| CARD-5 | Text fields accept Hindi (Unicode, Devanagari) and render correctly | P1 |
| CARD-6 | Long text shrinks or wraps and never overflows the card. A warning appears if text is too long | P0 |
| CARD-7 | Card settings are saved, so reopening the builder shows the last version. Changes to the wedding details update the card | P0 |
| CARD-8 | A switch adds the card to guest invitation emails | P1 |
| CARD-9 | A story size, 1080 by 1920 px, for phone status posts | P2 |
| CARD-10 | The card is not counted in the 1,000-photo limit | P0 |

### 7.11 Wedding website and guest page (SITE)

The wedding website is the guest page. It is visible only to invited guests through their personal link. It is mobile-first and needs no login.

**Access rules**

| Address | Result |
| --- | --- |
| Plain wedding address (no link part) | “Invitation only” page with only the couple’s names. No other data |
| Valid personal link, website Published | The full guest page for that family |
| Valid personal link, website Draft | Friendly “The wedding website is not live yet” page |
| Unknown, deleted or regenerated link | “This link isn’t valid. Please ask the family for your invitation” page |

**Sections, in order**

| # | Section | Content |
| --- | --- | --- |
| 1 | Hero | Theme artwork, “Namaste, \[family\]”, the couple’s names, wedding date, city, days left |
| 2 | Welcome and story | Welcome message and Our story, shown only if filled |
| 3 | Your events | One card per invited event: name, date, time, venue name and address, **Map** button, description, schedule, RSVP controls, **Add to calendar** |
| 4 | Live | The live stream player and title, shown only when a stream is visible to this family |
| 5 | Photos | **Add your photos** button, albums by event, tap to view and download |
| 6 | Footer | The couple’s reply-to email as “Questions?” (if the couple allows), small “Made with Make My Marriage” |

| ID | Requirement | Priority |
| --- | --- | --- |
| SITE-1 | The page shows only data for that family’s events. It never shows other families, the budget, tasks or vendors | P0 |
| SITE-2 | The page is designed first for a 360 px wide phone and works up to 480 px wide. On wider screens it stays a centered column | P0 |
| SITE-3 | Body text is at least 16 px, buttons at least 48 px tall, with strong colour contrast | P0 |
| SITE-4 | A sticky bottom bar jumps to Events, Live (only when present) and Photos | P1 |
| SITE-5 | The page loads fast on a slow phone connection. Target: first view under 3 seconds on 4G, page weight under 300 KB before photos | P0 |
| SITE-6 | The page is not indexed by search engines. Link previews (for example in WhatsApp) show “You’re invited: Riya and Arjun” and the theme image, never a family name or event details | P1 |
| SITE-7 | **Add to calendar** downloads a calendar file for the event with its time and venue | P1 |
| SITE-8 | The Map button opens the saved map link in the phone’s maps app or browser | P0 |
| SITE-9 | After the wedding date the page still works. Past events are marked as completed and RSVP is locked | P0 |
| SITE-10 | The page works on low-memory phones: no heavy animations, and images are sized for phones | P1 |
| SITE-11 | The theme applies to the whole page, including the invalid-link and not-live pages | P0 |
| SITE-12 | The Our story section can include a single cover photo uploaded by the couple | P2 |

### 7.12 Themes (THEME)

A theme changes only the look (colours, fonts, borders, artwork). Content and layout stay the same, so more themes can be added later at low cost. Themes apply to the guest page, invitation emails and the digital card.

| Theme | Look | Colours | Fonts |
| --- | --- | --- | --- |
| **Celebration** | Bright, modern, playful | Pink #E6397A, orange #FF8A3D, background #FFF7F2, text #3A1F2B | Poppins for headings and body |
| **Traditional Indian** | Maroon and gold with mandala-style borders | Maroon #7A1F1F, gold #C9A227, cream #FFF6E5, text #3B1010 | Cormorant Garamond for headings, Noto Sans for body |
| **Royal Floral** | Cream with soft flowers and elegant type | Blush #E8B4B8, sage #6B8F71, cream #FBF7F0, text #2F3B33 | Playfair Display for headings, Lato for body |

| ID | Requirement | Priority |
| --- | --- | --- |
| THEME-1 | Every theme meets WCAG AA text contrast on all backgrounds | P0 |
| THEME-2 | Every theme includes a Devanagari fallback font (Noto Sans Devanagari) so Hindi names render | P1 |
| THEME-3 | The theme picker shows a small preview of the guest page in each theme | P0 |
| THEME-4 | Theme artwork is light (SVG or small compressed images) to protect page weight | P0 |
| THEME-5 | Adding a theme later needs no change to page content or layout | P1 |

### 7.13 Live stream (LIVE)

The couple pastes a YouTube link and guests watch it on their personal page.

| Field | Required | Rules |
| --- | --- | --- |
| Title | Yes | Up to 80 characters, for example “Pheras live” |
| YouTube link | Yes | Accepts watch, live, short and embed links |
| Linked event | No | If chosen, only families invited to that event see the stream. Otherwise everyone sees it |
| Visible to guests | Yes | Switch. Default Off |
| Note | No | Up to 120 characters, for example “Starts at 6 PM” |

| ID | Requirement | Priority |
| --- | --- | --- |
| LIVE-1 | Add, edit, delete streams. Up to 5 per wedding | P0 |
| LIVE-2 | Streams appear only on guest pages and only while Visible is on | P0 |
| LIVE-3 | The player is a responsive 16 by 9 embed that fits a phone width | P0 |
| LIVE-4 | The link is checked for being a valid YouTube address. Anything else is refused with a clear message | P0 |
| LIVE-5 | If the video cannot be embedded, show an **Open on YouTube** button | P1 |
| LIVE-6 | The settings screen advises setting the YouTube video to Unlisted and explains that a determined guest could still share the YouTube address | P0 |
| LIVE-7 | Before a stream starts, the guest sees the note and a friendly “Not live yet” state from the YouTube player | P1 |

### 7.14 Photo gallery (PHOTO)

Guests add photos with no account, through a QR code or a link. Photos are organised in albums, one per event plus a General album.

**How guests reach photos**

- **Personal link.** The Photos section of a family’s guest page.
- **Wedding photo link and QR code.** A shared, hard-to-guess link for the venue (for example on a printed card on tables). It works for anyone who has it.

Anyone with either link can view, add and download photos. Photos are never listed publicly or indexed.

| Rule | Value |
| --- | --- |
| Accepted formats | JPEG, PNG, WebP, HEIC (converted to JPEG) |
| Maximum original size | 15 MB per photo |
| Maximum per batch | 20 photos |
| Processing | Resized to at most 2,048 px on the longest side, JPEG quality about 80, target 800 KB to 1.5 MB. A 400 px thumbnail is made. Location data (EXIF GPS) is removed. Orientation is corrected |
| Photos per wedding | 1,000 (a setting) |
| Retention | 1 year after the wedding date, then deleted automatically. Owners are emailed 30 days before |
| Uploader name | Optional, up to 40 characters, remembered on the device |
| Upload speed limit | 100 photos per device per day |

| ID | Requirement | Priority |
| --- | --- | --- |
| PHOTO-1 | One album per event is created automatically, plus a General album | P0 |
| PHOTO-2 | A guest chooses an album, then picks photos from the camera roll or takes one, with upload progress for each | P0 |
| PHOTO-3 | Failed uploads can be retried. A weak connection never loses selected photos | P0 |
| PHOTO-4 | Photos appear in the album immediately. There is no approval step | P0 |
| PHOTO-5 | A grid of thumbnails, newest first. Tapping opens a full-screen viewer with swipe, and a **Download** button for one photo | P0 |
| PHOTO-6 | Owners and organizers see a Photos screen with the wedding link, the QR code (PNG download and a print-friendly page), album counts and a meter of photos used out of 1,000 | P0 |
| PHOTO-7 | Owners and organizers can delete any photo. Deletion is permanent and asks for confirmation | P0 |
| PHOTO-8 | Owners and organizers can move a photo to another album | P1 |
| PHOTO-9 | **Reset photo link** creates a new link and QR code and invalidates the old one, after confirmation | P0 |
| PHOTO-10 | **Pause uploads** switch. While paused, guests can still view and download | P0 |
| PHOTO-11 | At 900 photos, owners see a warning. At 1,000, uploads stop and guests see a friendly message | P0 |
| PHOTO-12 | Photos are available only while the website is Published | P0 |
| PHOTO-13 | After deletion at the end of retention, the page says “Photos are no longer available” | P0 |
| PHOTO-14 | Duplicate detection of the same photo uploaded twice | P2 |

### 7.15 Tasks (TASK)

| Field | Required | Rules |
| --- | --- | --- |
| Title | Yes | Up to 120 characters |
| Description | No | Up to 1,000 characters |
| Owner | No | Pick an owner or organizer, or type any name (up to 60 characters) such as “Mama ji” or “Pandit ji” |
| Status | Yes | To do, In progress, Done. Default To do |
| Due date | No | Date |
| Event | No | Link to an event |
| Added by | System | The user who created it |

| ID | Requirement | Priority |
| --- | --- | --- |
| TASK-1 | Add, edit, delete tasks. Up to 500 per wedding | P0 |
| TASK-2 | **Quick add** with only a title, from the list header | P0 |
| TASK-3 | Change status from the list with one tap. A checkbox marks Done | P0 |
| TASK-4 | Filters: status, owner, due (overdue, this week, no date), event | P0 |
| TASK-5 | Sort by due date, status or date added. Default is due date, soonest first, with Done at the bottom | P0 |
| TASK-6 | Overdue tasks that are not Done are marked in red with the number of days late | P0 |
| TASK-7 | A **My tasks** filter shows tasks owned by the logged-in user | P1 |
| TASK-8 | A typed owner who is not a user is a plain label. They get no notifications in this version | P0 |
| TASK-9 | The dashboard shows pending, overdue and due this week | P0 |
| TASK-10 | Email an organizer when a task is assigned to them, and a due-date reminder | P2 |

### 7.16 Expenses (EXP)

One total budget and a simple expense list. All amounts are in rupees.

| Field | Required | Rules |
| --- | --- | --- |
| Title | Yes | Up to 100 characters |
| Amount | Yes | Rupees, 0.01 to 9,99,99,999. Up to 2 decimals. No negative amounts |
| Category | Yes | Venue, Catering, Decor and flowers, Clothes and jewellery, Photography and video, Pandit and rituals, Music and entertainment, Gifts and favours, Transport, Invitations and printing, Makeup and mehndi, Miscellaneous |
| Date | Yes | Defaults to today |
| Event | No | Link to an event |
| Vendor | No | Link to a vendor from the vendor list (P1) |
| Note | No | Up to 300 characters |
| Added by | System | The user who added it |

| ID | Requirement | Priority |
| --- | --- | --- |
| EXP-1 | Set and edit one **total budget** in rupees | P0 |
| EXP-2 | Add, edit, delete expenses. Up to 1,000 per wedding | P0 |
| EXP-3 | A summary shows budget, spent, remaining and a progress bar. Over budget turns red and shows the overspend | P0 |
| EXP-4 | A breakdown of spending by category and by event, as simple bars with amounts. These are totals only, not limits | P0 |
| EXP-5 | Filters: category, event, date range. Search by title. Sort by date or amount | P0 |
| EXP-6 | Amounts use Indian digit grouping (for example ₹4,20,000). The dashboard also uses the short form (₹4.2L) | P0 |
| EXP-7 | Export expenses as CSV | P1 |
| EXP-8 | Deleting an expense asks for confirmation | P0 |

### 7.17 Vendors (VEN)

The couple’s own list of vendors. It is private and never shown to guests. Finding new vendors is Version 2.

| Field | Required | Rules |
| --- | --- | --- |
| Name | Yes | Up to 80 characters |
| Category | Yes | Venue, Caterer, Decorator, Photographer, Videographer, Makeup artist, Mehndi artist, Pandit, Band or DJ, Tent house, Transport, Invitation printer, Florist, Jeweller, Clothes and tailor, Other |
| Contact person | No | Up to 60 characters |
| Phone | No | Digits with country code |
| Email | No | Valid email |
| City or address | No | Up to 200 characters |
| Events | No | Multi-select, which events the vendor serves |
| Amount agreed | No | Rupees, informational. Not linked to payments |
| Status | Yes | Shortlisted, Booked, Cancelled. Default Shortlisted |
| Link | No | Website or Instagram address |
| Notes | No | Up to 1,000 characters |

| ID | Requirement | Priority |
| --- | --- | --- |
| VEN-1 | Add, edit, delete vendors. Up to 100 per wedding | P0 |
| VEN-2 | Search by name. Filter by category, status and event | P0 |
| VEN-3 | On phones, **Call** and **WhatsApp** buttons open the dialer or a WhatsApp chat with the vendor | P1 |
| VEN-4 | A total of amounts agreed for Booked vendors is shown at the top | P1 |
| VEN-5 | **Add expense** from a vendor opens a new expense with the vendor filled in | P1 |
| VEN-6 | Vendor data is visible to owners and organizers only | P0 |

### 7.18 General requirements (GEN)

| ID | Requirement | Priority |
| --- | --- | --- |
| GEN-1 | The interface is in English. All text is kept in one place so Hindi can be added in Version 2 without rewriting screens | P0 |
| GEN-2 | Dates display like 27 Feb 2027 and times in 12-hour format. All times are India Standard Time | P0 |
| GEN-3 | Every list has a friendly empty state, a loading state and an error state with a retry | P0 |
| GEN-4 | Every delete asks for confirmation and says what else will be affected | P0 |
| GEN-5 | Messages are short, plain and in the active voice, with no jargon | P1 |
| GEN-6 | A landing page explains the product and has Sign up and Log in | P1 |
| GEN-7 | Keyboard and screen-reader support for the planning app: labelled fields, focus states, no colour-only meaning | P1 |
| GEN-8 | A “Send feedback” link in the planning app | P2 |
| GEN-9 | Install the planning app on a phone home screen (PWA) | P2 |
| GEN-10 | Owner can delete the wedding. All data, including photos, is removed within 7 days | P1 |

### 7.19 System emails (MAIL)

| Email | Trigger | To | Contents |
| --- | --- | --- | --- |
| Verify email | Sign up | New user | Verification link |
| Reset password | Forgot password | User | Single-use link valid 60 minutes |
| Organizer invitation | Owner invites | Organizer | Who invited them, wedding names, button to join, valid 7 days |
| Guest invitation | Send invitation | Family | Themed header, greeting, the family’s events, personal link button, card image if enabled |
| RSVP reminder | Automatic or manual | Family | Pending events and a link button, plus a Stop reminders link |
| Photo deletion notice | 30 days before deletion | Owners | Date of deletion and a note to download photos |

**Rules for all emails:** readable on phones, plain and short, English, sent from a no-reply address with the couple’s reply-to for guest emails, bounces and failures recorded, and no personal data of other guests inside.

## 8. End-to-end example

1. **Riya** signs up on her phone, creates the wedding (Riya and Arjun, 27 Feb 2027, Patna) and picks the Traditional Indian theme.
2. She applies the Mithila template, then sets real dates and venues. Tilak, Haldi and Mehndi are at Arjun’s village. Baraat and Varmala are at her village.
3. She invites her father and Arjun’s brother as organizers by email. They join and start adding guests from their own side.
4. Families are added with side, members and the events each is invited to. The Sharma family (Groom side, 5 members) is invited to Haldi and Baraat.
5. Riya creates the digital invitation card and shares it on WhatsApp with friends.
6. She publishes the website and taps **Send to all**. Families with email get their personal link by email. For others she taps **Copy WhatsApp message**.
7. **Sharma uncle** opens his link on his phone. He sees a maroon and gold page with only his two events. He taps Yes for Haldi with 4 people and Yes for Baraat with 5 people.
8. Riya’s dashboard updates at once. After 7 days the app emails the families who have not replied. Riya can also press **Send reminder**.
9. Meanwhile the family tracks tasks, vendors and expenses against the total budget.
10. On the wedding day Riya adds the YouTube live link and switches it on. She prints the photo QR code for the tables.
11. Guests scan the code, pick an event album and upload photos. Everyone can view and download them.
12. For one year after the wedding the family can download photos. Then they are deleted, after a notice.

## 9. Website address and links

| Item | Format | Example |
| --- | --- | --- |
| Product and planning app | The product domain | `makemymarriage.com` |
| Wedding address | `<slug>.<product domain>` | `riya-arjun-27feb.makemymarriage.com` |
| Personal link | `<wedding address>/g/<token>` | `riya-arjun-27feb.makemymarriage.com/g/sharma-x7k2m9qa` |
| Wedding photo link | `<wedding address>/p/<photo token>` | `riya-arjun-27feb.makemymarriage.com/p/k3v9x2m8q7ab` |

**Address (slug) rules**

- Built from bride name, groom name and the day and month of the wedding. Lowercase letters, digits and hyphens only. 3 to 40 characters.
- If taken, a number is added (`-2`, `-3`). Slugs are unique across the whole product.
- Reserved words cannot be used, for example `www`, `app`, `admin`, `api`, `login`, `signup`, `help`, `mail`.
- The product domain is the base. Each couple’s names and date sit in front of it, so couples never see another product’s name in their address.

**Token rules**

- Personal link token: a readable prefix from the family name (letters and digits only, up to 12 characters), a hyphen, then 8 random characters. Unique across the product.
- Photo link token: 12 random characters.
- Tokens use random generation, never counters or names alone, so they cannot be guessed by trying others.
- Regenerating a token makes the old one invalid at once.

**During development.** Use the free address from the hosting service with path-based links, for example `yourapp.example.com/riya-arjun-27feb/g/sharma-x7k2m9qa`. The wildcard subdomain setup is added at launch when the real domain is bought. The final routing is decided together with the tech stack.

## 10. Mithila starter template (draft for correction)

The template creates suggested events. It sets only a name, a short description and a hint about where each is usually held. The couple sets the real dates, times and venues.

| # | Event | Usually held at | Short description |
| --- | --- | --- | --- |
| 1 | Sagun | Groom’s side | Gifts and blessings sent to the groom’s family to fix the match |
| 2 | Tilak | Groom’s side | The bride’s family visits to formally accept the groom |
| 3 | Haldi | Both sides | Turmeric ceremony before the wedding |
| 4 | Mehndi | Bride’s side | Henna application and celebration |
| 5 | Matkor | Both sides | Pre-wedding ritual to invite the family deities and elders |
| 6 | Baraat and Dwar Puja | Bride’s side | The groom’s procession arrives and is welcomed |
| 7 | Varmala (Jaimala) | Bride’s side | Exchange of garlands |
| 8 | Vivah (Pheras) | Bride’s side | Main wedding rituals, including Sindoor Daan |
| 9 | Kohbar | Bride’s side | Post-wedding ritual in the traditional Kohbar room |
| 10 | Vidai | Bride’s side | Farewell of the bride |
| 11 | Reception | Groom’s side | Celebration for relatives and friends |

The “usually held at” value is a hint shown while editing, not a stored rule. Every event can be renamed, edited or deleted. More regional templates come in Version 2.

## 11. Data model (Version 1)

The final database design is made when the tech stack is chosen. Every record also holds created time, updated time and, where noted, added by and last edited by.

| Entity | Main fields | Notes |
| --- | --- | --- |
| User | id, name, email, password hash, email verified, created at | One wedding per user in Version 1 |
| Wedding | id, bride name, groom name, date, city, welcome message, story, tagline, theme, slug, reply-to email, website status, reminder settings, photo token, photo uploads open, photo limit | Reminder settings: on or off, first after days, repeat days, maximum |
| WeddingMember | wedding, user, role (Owner or Organizer), relationship label, added by | Up to 2 owners and 10 organizers |
| OrganizerInvite | wedding, name, email, token, status, expires at, invited by | Status: Pending, Active, Expired, Cancelled |
| Event | wedding, name, date, start time, end time, venue name, address, map link, description, dress code, needs-details flag | Date and time order |
| ScheduleItem | event, time, title, note |  |
| GuestFamily | wedding, family name, greeting override, side, members, phone, email, private note, link token, invitation status, invited at, first opened at, reminders stopped, reminder count, last reminder at | Link token is unique |
| Invitation | family, event, RSVP status (Pending, Yes, No), people coming, replied at, replied by (guest or user) | One row per family per invited event. Unique on family and event |
| EmailLog | wedding, family, type, sent at, status, error | Types: invitation, reminder automatic, reminder manual |
| Task | wedding, title, description, owner user, owner name text, status, due date, event, added by | Owner is a user or free text, or empty |
| Expense | wedding, title, amount, category, date, event, vendor, note, added by | Amount in rupees with 2 decimals |
| Budget | wedding, total amount | One per wedding |
| Vendor | wedding, name, category, contact person, phone, email, address, amount agreed, status, link, notes, added by | Linked to events through VendorEvent |
| LiveStream | wedding, title, YouTube video id, event, visible, note | Up to 5 |
| Album | wedding, event (empty for General), name | One per event, plus General |
| Photo | album, file reference, thumbnail reference, size, uploader name, uploaded at, source (family or photo link) | Counted against the wedding limit |
| InvitationCard | wedding, design, names, host lines, tagline, events shown, footer note, attach to emails | One per wedding |
| PasswordReset and EmailVerification | user, token, expires at, used at |  |

**Relationships.** A Wedding has many Members, Events, GuestFamilies, Tasks, Expenses, Vendors, LiveStreams and Albums. An Event has many ScheduleItems. GuestFamilies and Events are linked through Invitations. An Album belongs to an Event or is General, and has many Photos.

## 12. Screens (Version 1)

**Public**

| Screen | Notes |
| --- | --- |
| Landing page | Product explanation, Sign up, Log in |
| Sign up, Log in, Forgot and reset password | Single column on every device |
| Accept organizer invitation | Sign up or log in, then join |

**Planning app (owners and organizers)**

| Screen | On phone |
| --- | --- |
| Wedding setup (first time) | Step-by-step full-screen form |
| Dashboard | Single column of widgets |
| Events list, add and edit event, event detail with schedule | Cards. Edit opens a full-screen sheet |
| Guests list with filters and bulk actions | Cards with a filter sheet. Selection mode for bulk actions |
| Add and edit family, family detail | Full-screen sheet |
| Invitation grid | Scrolls sideways inside its own area, with the family name column fixed |
| Invitations and reminders (send, history, settings) | Cards |
| Digital invitation card builder | Preview on top, form below |
| Tasks list, add and edit task | Cards, quick add at the top |
| Expenses list, summary, add and edit expense, budget | Summary on top, cards below |
| Vendors list, add and edit vendor | Cards with Call and WhatsApp buttons |
| Live stream list and editor | Cards |
| Photos (QR code, link, albums, delete, settings) | Albums as a grid |
| Organizers (invite, status, remove) | Cards |
| Settings (wedding details, theme, address, publish, reminders) | Sections in a single column |
| Account | Single column |

**Guest (no login)**

| Screen | Notes |
| --- | --- |
| Guest page | Hero, welcome, events with RSVP, live, photos, footer |
| Photo upload and album viewer | Album picker, upload progress, full-screen viewer |
| Invitation only page | Plain wedding address |
| Not live yet page | Website is Draft |
| Invalid link page | Unknown, deleted or regenerated link |
| Photos unavailable page | Retention ended |

## 13. Acceptance criteria for key flows

| # | Scenario | Expected result |
| --- | --- | --- |
| A1 | A new user signs up and completes setup | A wedding exists, the dashboard opens, the website is Draft, and the address is unique |
| A2 | An owner applies the Mithila template to an empty wedding | 11 events appear, each marked “needs date and venue” until edited |
| A3 | An organizer is invited by email and accepts | They see all data, including budget, and cannot see any add or remove option for organizers, the address or publishing |
| A4 | A family is added with 5 members, invited to 2 of 4 events | Their personal link shows exactly those 2 events and no other family’s data |
| A5 | A guest opens a valid link while the website is Draft | They see the “not live yet” page, with no event data |
| A6 | A guest replies Yes with 4 for Haldi, then changes it to No | The dashboard shows Yes 4, then No with 0 people confirmed, with no leftover count |
| A7 | A guest enters a count above the family size | The control stops at the family size. The reply is never saved above it |
| A8 | An owner presses Send to all with 20 families, 5 without email | A confirmation shows 15 emails and 5 skipped. 15 are sent and each family shows Sent |
| A9 | A family has not replied 7 days after the invitation | One automatic reminder is sent at 9 AM, listing only pending events. After 3 reminders none are sent |
| A10 | An owner regenerates a family’s link | The old link shows the invalid-link page at once. The new link works |
| A11 | A guest uploads 12 photos to the Haldi album on a weak connection | Progress is shown for each. Failures can be retried. Photos that upload successfully appear in the album |
| A12 | The wedding reaches 1,000 photos | Uploads stop with a friendly message. Viewing and downloading still work |
| A13 | An owner adds a YouTube link linked to the Baraat event and turns it on | Only families invited to Baraat see the player |
| A14 | The couple creates a card with long text | Text wraps or shrinks inside the card. A PNG can be downloaded and shared |
| A15 | An expense takes spending over the total budget | The summary turns red and shows the overspend |
| A16 | A user opens the planning app at 360 px wide | Every screen is usable with no sideways scrolling, except the invitation grid’s own scroll area |

## 14. Limits (all adjustable settings)

| Item | Limit |
| --- | --- |
| Owners per wedding | 2 |
| Organizers per wedding | 10 |
| Events per wedding | 30 |
| Schedule items per event | 30 |
| Guest families per wedding | 1,000 |
| Members per family | 50 |
| Tasks per wedding | 500 |
| Expenses per wedding | 1,000 |
| Vendors per wedding | 100 |
| Live streams per wedding | 5 |
| Events on the digital card | 5 |
| Photos per wedding | 1,000 |
| Photos per batch | 20 |
| Photos per device per day | 100 |
| Original photo size | 15 MB |
| Photo retention | 1 year after the wedding date |
| Automatic reminders per family | 3 (setting, up to 5) |
| Organizer invitation validity | 7 days |
| Password reset validity | 60 minutes |

## 15. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Responsiveness | The planning app works from 360 px wide phones to wide desktops. The guest page is built for phones and stays one centered column on wide screens |
| Performance | Guest page first view under 3 seconds on 4G, page weight under 300 KB before photos. Planning screens respond in under 2 seconds for typical data |
| Browsers | Latest two versions of Chrome, Safari (including iOS), Firefox and Edge |
| Security | HTTPS everywhere. Passwords hashed. Sessions expire. Each wedding’s data is visible only to its owners and organizers. Guest links use random tokens. Role checks happen on the server for every action, not only in the screen |
| Privacy | Guest phone numbers and emails are visible only to owners and organizers. Photos are reachable only through a token link and never listed publicly or indexed. Photo location data is removed. Pages are not indexed. A fuller privacy policy and consent flow come in a later version |
| Reliability | Daily backups where the hosting service allows. Failed emails and uploads are recorded and can be retried |
| Scale | A wedding with 1,000 families, 30 events and 1,000 photos runs without noticeable slowdown |
| Accessibility | Large touch targets, readable sizes, strong contrast, labelled fields, visible focus, no meaning by colour alone |
| Cost | Must run on free tiers during learning. Photo storage and email volume are the two costs to watch, so the photo limit and daily email limit are settings |
| Language | English. All text is kept in one place so Hindi can be added without rewriting screens |
| Time | All times are India Standard Time in Version 1 |

## 16. Edge cases

- Two families with the same name on different sides.
- A family invited to no events. Their page shows a greeting and a note that details will follow.
- An event’s date is changed after replies exist. Replies stay. The couple is reminded to tell guests.
- A guest opens the link after the wedding date. The page works, past events are marked completed and RSVP is locked.
- A guest taps Save twice. The last submission wins with no duplicate.
- A family’s members are reduced below an existing Yes count. The reply is reduced to the new count after confirmation.
- A wedding date is in the past during setup. Allowed with a warning.
- A website address is taken, or uses a reserved word. A message and suggestions are shown.
- An organizer is removed while logged in. The next action fails with a clear message and sends them to the sign-in screen.
- An organizer invite email already belongs to a user in another wedding. Refused with a message.
- A user forgets a password and no longer has the email. Out of scope for Version 1.
- A guest is offline when replying or uploading. The entered data stays on screen so they can retry.
- A photo is larger than 15 MB or an unsupported file type. Refused with a clear message, and the others in the batch continue.
- A YouTube video cannot be embedded. An **Open on YouTube** button is shown.
- A guest forwards their link to someone else. Accepted in Version 1. The couple can regenerate the link.
- The daily email limit is hit during Send to all. The rest are queued for the next day.
- A user types Hindi in names or the card. It renders correctly and the interface stays English.
- Photo retention ends. Photos are deleted after a notice and the page says they are no longer available.

## 17. Success metrics

Because this is a learning project, early measures are simple and come from real weddings or pilot users.

| Metric | Target for Version 1 |
| --- | --- |
| Setup completion: sign up to a wedding with at least 3 events and 5 families | At least 70 percent of pilot couples |
| Guest RSVP rate among families who open the link | At least 60 percent |
| Time for a guest to send a reply | Under 1 minute |
| Organizers invited who become active | At least 70 percent |
| Wedding day photo uploads per wedding | At least 50 photos |
| Serious bugs found in a pilot with one real family wedding | Fewer than 5 |

## 18. Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Version 1 is very large for one person | The project does not ship | Keep every module simple, use the P1 and P2 labels to drop items first, and let real people try early |
| Photo storage costs and free-tier limits | Storage runs out | Compress photos on upload, cap at 1,000, delete after one year, and keep the cap a setting that can be lowered |
| Email sending limits on free plans | Invitations or reminders are delayed | A daily limit setting, a queue, and a copy-WhatsApp-message fallback for every family |
| Guests forward links or the photo QR code | Others can see events or photos | Accepted in Version 1. Links can be regenerated and uploads can be paused |
| A live stream link is shared by a guest | Others can watch | Advise Unlisted YouTube videos. Accepted in Version 1 |
| Older guests find the page hard | Low RSVP rate | Large text, big buttons, one clear action per event, tested with elders |
| Subdomain-per-couple setup is technical | Launch delay | Use path-based links while learning and add subdomains at launch |
| Ritual details vary by region and family | The template feels wrong | The template is fully editable. Ask users from several regions to review it |
| Privacy of guest contact details and photos | Loss of trust | Server-side role checks, random tokens, removed photo location data, a fuller policy later |



## 19. Later versions (high level)

### Version 2

- **Vendor discovery.** Find caterers, photographers and others, starting with one city and a small hand-made list.
- **Hindi** language for the planning app, the guest page, emails and the card.
- More regional templates and more themes and card designs.
- Import guests from Excel or phone contacts.
- RSVP deadline that locks replies, a guest note to the couple, meal preferences.
- Login with Google.
- Finer organizer permissions.
- Card personalized for each family.
- Other live stream platforms.

### Version 3 and later

- WhatsApp and SMS sending of invitations and reminders.
- Category-wise budgets, vendor payments (advance and balance), bride-versus-groom expense split, receipt uploads.
- Kanban task board, ready-made checklists, notifications for task owners who are not registered users.
- Accommodation, travel and meal tracking. Gifts and shagun tracking.
- Videos in the photo gallery and ZIP download of albums.
- Drag-and-drop website builder and custom domains.
- Seating chart, day-of coordination mode, and an expanded privacy and consent flow.
- Native mobile apps if needed.

## 20. Glossary

- **Family (guest family):** one invitation unit with one personal link.
- **Side:** Bride or Groom, to show whose guest the family is.
- **Owner:** the bride or groom, with full control.
- **Organizer:** a family member invited by an owner to help plan.
- **Personal link:** the unique web address for one family. It acts as both invitation and access.
- **Photo link:** the shared address and QR code for adding and viewing photos.
- **Slug:** the wedding’s address name, such as `riya-arjun-27feb`.
- **RSVP:** a family’s reply of Yes or No, with a headcount, for each event.
- **Theme:** the visual style of the guest page, emails and card.
- **Published and Draft:** whether the guest pages are live or still being prepared.

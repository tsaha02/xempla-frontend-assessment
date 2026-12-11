# Assessment 2, Section 4: AI code review of the dashboard

## In short

I asked an AI tool (Claude) to review the dashboard and chart code **twice**:

- **Round 1**, while building: 9 suggestions.
- **Round 2**, a fresh review of the finished code, including the new phone app: 9 more.

Every suggestion was checked against the code **and** the running app before a decision was made: by the AI's scripted browser tests, and by my own manual testing of the web app and of the Expo app on my phone. **The decisions are mine.**

| | Round 1 | Round 2 | Total |
|---|---|---|---|
| ✅ Accepted and fixed | 5 | 4 | **9** |
| ❌ Rejected | 3 | 3 | **6** |
| ⏸ Postponed | 1 | 1 | **2** |
| ✔ Verified, no change needed | – | 1 | **1** |

**How this fits my workflow:** I build with AI in a plan-first loop (spec → plan → my review → implementation → my review → manual testing). A code review is the same idea applied to finished code: the AI proposes, I verify and decide.

The point of this section: **AI suggestions are a starting point, not the answer.** Round 1 included one wrong and one risky suggestion. Round 2 found real bugs that Round 1 missed, so one review isn't enough either.

**How claims were checked:** by running the app on desktop and at phone width (360px), with the browser's timezone set to the US, and with the mock server set to "slow", "empty" and "error". For one bug, a value was temporarily removed from the data to see what the chart did, then put back.

---

## Round 1: while building

| # | Suggestion | Verdict | Decision |
|---|---|---|---|
| 1 | Don't read dates with `new Date("2026-12-06")` | Useful | ✅ Accepted |
| 2 | Sorting the dates changes the original data | Useful | ✅ Accepted |
| 3 | An old, late response can overwrite newer data | Useful | ✅ Accepted |
| 4 | The tooltip disappears instantly on phones | Useful | ✅ Accepted |
| 5 | The page scrolls sideways on phones | Useful | ✅ Accepted |
| 6 | Wrap every component in `React.memo` | Unnecessary | ❌ Rejected |
| 7 | Recalculate the chart values from the totals | Incorrect | ❌ Rejected |
| 8 | Type the data as `any` to save time | Risky | ❌ Rejected |
| 9 | Use a chart library instead of drawing it | Reasonable, but against the brief | ⏸ Not now |

### Accepted

**1. Dates showed the wrong day in some countries.**
`new Date("2026-12-06")` reads the date as midnight in **UTC** (London time). For someone in the US, that moment is still the 5th, so the chart would say **05 Dec**. In India it looks fine, which is why it's easy to miss.
*Fix:* read the year, month and day straight from the text. *Checked:* with a US timezone, the labels still read 06–12 Dec.

**2. Sorting the dates changed the original data.**
JavaScript's `sort()` **changes the list it's called on**, and that list belongs to the page's data.
*Fix:* copy the list, then sort the copy. Only the order changes, never the values, as the brief requires.

**3. An old response could overwrite newer data.**
Clicking "Try again" twice, or switching tabs while loading, could let an older request finish *last*.
*Fix:* each request gets a number, and only the newest may update the screen. *Checked:* with the "slow" mode, switching tabs mid-load.

**4. The tooltip disappeared instantly on phones.**
On touch screens, "the pointer left" fires the moment your finger lifts.
*Fix:* only hide on "pointer left" for a mouse. On a phone it stays until you tap elsewhere.

**5. The page scrolled sideways on phones.**
The page was 458px wide on a 360px screen, because a hidden table for screen readers ignored "be 1px wide".
*Fix:* put the table in a hidden box. *Checked:* the page is now exactly 360px wide.

### Rejected

**6. "Wrap every component in `React.memo`" (unnecessary).**
`React.memo` stops a component from redrawing when nothing it uses has changed. Here it buys nothing: the dashboard redraws once per load, and hovering the chart only redraws the **chart**, because the "selected day" lives inside it. It would only add code to maintain.

**7. "Recalculate the chart values from the totals" (incorrect).**
That breaks the brief, which says to use the chart values **exactly as given**. Daily counts and current totals measure different things, so they aren't supposed to add up.

**8. "Type the data as `any` to move faster" (risky).**
`any` turns off TypeScript's checks exactly where data enters the app. A renamed field on the server would quietly show nothing instead of being flagged. Everything stays fully typed.

### Postponed

**9. "Use a chart library."**
In a real project I'd probably use one (for example Recharts). The brief lists only React, TypeScript and React Native, so I decided to draw the chart by hand in SVG rather than add a library. It still meets every requirement: two lines, axis titles, legend, a tooltip with the date and both values, resizing, keyboard use, and screen-reader support.

---

## Round 2: fresh review of the finished code

| # | Suggestion | Verdict | Decision |
|---|---|---|---|
| A | Screen readers never hear "Loading dashboard…" | Useful | ✅ Accepted |
| B | Headings skip a level (h1 → h3) | Useful | ✅ Accepted |
| C | A missing chart value is drawn as 0, or breaks the line | Useful | ✅ Accepted |
| D | The tooltip covers the card title at the highest point | Useful | ✅ Accepted |
| E | Count all filter chips in one pass | Unnecessary | ❌ Rejected |
| F | Reject impossible dates like 2026-02-31 | Unnecessary | ❌ Rejected |
| G | Guard against two rows with the same date | Unnecessary | ❌ Rejected |
| H | If a reload fails, keep showing the old data | Good idea, design change | ⏸ Not now |
| I | On the phone, can the page still scroll when your finger starts on the chart? | Useful check | ✅ Verified on a real phone: works |

### Accepted (I accepted these four), each confirmed in the running app before fixing

**A. Screen readers never heard "Loading dashboard…".**
The message sat inside the grey placeholder block, which is marked hidden from screen readers. So it was silenced too.
*Fix:* move the message out of the hidden block and mark it as a status message. *Checked:* it's no longer inside a hidden area.

**B. Headings skipped a level.**
The page went h1 (page title) → h3 (KPI cards) → h2 (chart). Screen-reader users jump around a page by headings, and accessibility checkers flag skipped levels.
*Fix:* add a heading "Key performance indicators" above the cards, visible only to screen readers. *Checked:* the order is now h1 → h2 → h3.

**C. A missing chart value was drawn wrongly.**
*What I saw:* when I removed one value from the data, a missing value (`null`) was silently drawn as **0**, a fake drop to zero that looks like real data. A missing field produced `NaN` in the drawing and broke the line.
*Fix:* a missing value now leaves a **gap** in the line, shows **"—"** in the tooltip, and is ignored when choosing the y-axis numbers. That's honest ("no data here") and changes no values, which matters for this brief. The line-drawing code moved to the shared folder, so the **web and phone charts both** get the fix.
*Checked:* on web and phone, the line breaks at the missing day and the tooltip says "Created Work Orders —". Then the real data was put back.

**D. The tooltip covered the card title at the peak.**
*What I saw:* hovering 11 Dec (value 25, the highest point) pushed the tooltip above the chart, over "Daily, last 7 days". "Completed Work Orders" also wrapped onto two lines.
*Fix:* if there isn't room above a point, the tooltip goes **beside** it, on whichever side has more space. Its labels stay on one line. *Checked:* first, peak and last day, on desktop and at 360px. The tooltip always stays inside the card.

### Rejected

**E. "Count all filter chips in one pass" (unnecessary).** There are 3 activities and 4 chips. The current code is simpler, and the difference can't be measured.

**F. "Reject impossible dates like 2026-02-31" (unnecessary).** Dates come from the server in a fixed format. Checking that a date really exists belongs on the server, not in every screen.

**G. "Guard against two rows with the same date" (unnecessary).** The API promises one row per day. Defending every screen against every way an API could break adds noise. If it happened, the right fix is on the server.

### Postponed

**H. Keep showing old data when a reload fails.** Right now a failed reload replaces the dashboard with an error and "Try again". Showing the last good data with an error banner is friendlier, but it changes how the page handles state, so I'd discuss it with the team first.

### Verified on a real device

**I. Scrolling past the chart on a real phone (verified).** The phone chart listens for touches so you can drag across it, which could have blocked scrolling the page. I tested it in Expo Go on my phone: starting a vertical swipe on the chart scrolls the page normally, and dragging sideways still moves the tooltip. No change needed.

---

## The brief's checklist

| The brief asked me to check | Result |
|---|---|
| Chart data mapping and date order | Dates read without timezone shift, sorted in order, values untouched; missing values shown as gaps, not zeros (1, 2, 7, C). |
| Loading, error, empty and API failure | Placeholders while loading, now also announced to screen readers; an error with "Try again"; zeros and friendly messages when empty. Test each with `?mock=slow`, `error`, `empty` (A, H). |
| Component separation, types, unnecessary re-renders | Shared logic → data hook → page → cards, chart and list. The chart's line drawing is shared by web and phone. Strict TypeScript, no `any`. Hovering redraws only the chart (6, 8, C). |
| Accessibility, labels, tooltips, responsiveness | Axis titles, legend, dashed and solid lines, arrow keys on the chart, correct heading order, spoken updates, and a tooltip that never covers the title or leaves the card (4, 5, A, B, D). |

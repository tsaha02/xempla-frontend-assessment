# Xempla: AI-Native Frontend Engineer Assessment

**Candidate:** Tanmoy
**Live demo:** https://glittery-sawine-96dd5f.netlify.app ([Work Orders](https://glittery-sawine-96dd5f.netlify.app/#work-orders) · [Dashboard](https://glittery-sawine-96dd5f.netlify.app/#dashboard) · [error state](https://glittery-sawine-96dd5f.netlify.app/?mock=error#dashboard))
**Repository:** https://github.com/tsaha02/xempla-frontend-assessment
**Mobile:** an Expo app in [`mobile/`](mobile); see [Run the mobile app](#run-the-mobile-app-expo-go)
**Stack:** React 18 + TypeScript (strict) for web, React Native with Expo for mobile. Vite is only the web dev server. No UI, chart, router or state libraries: the brief names React, TypeScript and React Native, so everything else is plain CSS and SVG.

## Run the web app

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # strict TypeScript check
npm run build
```

The top bar switches between the two assessments (`#work-orders`, `#dashboard`).

## Run the mobile app (Expo Go)

The brief asks for one small React Native component per assessment. The two components are in a small Expo app with both assessments as tabs, so they can be tried on a real phone.

```bash
cd mobile
npm install
npx expo start     # shows a QR code
```

1. Install **Expo Go** from the App Store / Play Store (it must support Expo SDK 58).
2. Scan the QR code: with the Camera app on iPhone, or from inside Expo Go on Android. The phone and computer must be on the same Wi-Fi. If they can't be, use `npx expo start --tunnel`.
3. Or press `w` in the terminal to open the same app in a browser.

The mobile app **reuses the web app's code**: the same types, business rules, mock API, and even the same `useWorkOrders` and `useApiData` hooks, imported from `../src`. Only the screens are written in React Native. `mobile/metro.config.js` explains the small bundler setup this needs (one shared copy of React).

### Testing loading, empty and error states

The mock API has modes, set from the URL or the links in the page footer (on mobile: the "Test API states" bar):

| URL | What happens |
|---|---|
| `/?mock=normal` | Data loads after ~0.5s (default) |
| `/?mock=slow` | 2.5s delay, to see loading states |
| `/?mock=empty` | APIs return no data |
| `/?mock=error` | Every request fails, so you can see the error + "Try again" |
| `/?mock=save-error` | Data loads, but **Approve** fails |

---

## Requirement coverage

Every line of both briefs, and where it's answered.

### Coverage: Assessment 1

| Brief | Where |
|---|---|
| §2 List or table · search by WO number or asset · filter by status · priority and status shown clearly · Approve only for Pending · Approve sets status to Approved · empty search/filter result | Live demo, "1 · Work Orders" tab · `src/web/work-orders/` · [checklist below](#assessment-1-work-order-approval-workflow) |
| §3 React Native primitives (View, Text, TextInput, Pressable, StyleSheet) | `mobile/work-orders/WorkOrdersScreen.tsx`, `WorkOrderRow.tsx` (runnable in Expo Go) |
| §3 Navigation to a work-order detail screen | [React Native doc §2](docs/assessment-1-react-native.md) |
| §3 Shared types, validation rules, API functions, business logic | [React Native doc §3](docs/assessment-1-react-native.md) · `src/shared/work-orders/` (the mobile app imports it directly) |
| §3 Platform-specific UI and interaction differences | [React Native doc §4](docs/assessment-1-react-native.md) |
| §4 Debugging: weak types · direct mutation · unused `map` result · same array reference · stale state · no API/loading/error handling · corrected version | [Debugging doc](docs/assessment-1-debugging.md) · the fix is live in `useWorkOrders.ts` |

### Coverage: Assessment 2

| Brief | Where |
|---|---|
| §2 KPI cards: Total Assets, Active, Completed, Pending Work Orders, Critical Alerts | Live demo, "2 · Dashboard" tab · `KpiCard.tsx` + `getKpis()` |
| §2 Line graph, two series (Created, Completed); values exactly as supplied | `WorkOrderTrendChart.tsx` · data in `src/shared/dashboard/mockData.ts`, unchanged |
| §2 X-axis Date · Y-axis Number of Work Orders · legend · tooltip with the date and both values | Same chart (tooltip works with mouse, touch and arrow keys) |
| §2 Recent activities with a status filter | `RecentActivities.tsx` |
| §2 Data loaded from a mock API function | `fetchDashboard()` in `src/shared/dashboard/api.ts` |
| §2 Loading, error and empty states | Try `?mock=slow`, `?mock=error`, `?mock=empty` (links in the page footer) |
| §2 Responsive dashboard and graph · how the graph adapts for mobile | Resize the browser or open it on a phone · [React Native doc §4](docs/assessment-2-react-native.md) · the Expo app's chart |
| §3 React Native components and layout · KPI card or activity row | [React Native doc §1](docs/assessment-2-react-native.md) · `mobile/dashboard/` (both `KpiCard` and `ActivityRow`) |
| §3 Charting approach or library for React Native, and why | [React Native doc §2](docs/assessment-2-react-native.md) |
| §3 Sharing API services, types and data transformation | [React Native doc §3](docs/assessment-2-react-native.md) · the mobile app imports `src/shared/dashboard/` |
| §3 Keeping the chart readable on small screens | [React Native doc §4](docs/assessment-2-react-native.md) |
| §4 AI review: at least two suggestions classed useful, incorrect, unnecessary or risky, with what I'd accept and why · the four check areas | [AI review doc](docs/assessment-2-ai-review.md): 18 suggestions over two rounds, plus the brief's checklist |

### Coverage: both assessments

| Brief | Where |
|---|---|
| React, TypeScript, React Native | Strict TypeScript, no `any`, no extra UI, chart, router or state libraries |
| Use AI as an engineering assistant; validate and take ownership | [How I built this with AI](#how-i-built-this-with-ai) |

---

## Project structure

```
src/
  shared/                      ← platform-independent: reused as-is by React Native
    mockServer.ts              mock API modes (normal / slow / empty / error / save-error)
    work-orders/               types, mock data, API, business rules (Assessment 1)
    dashboard/                 types, mock data, API, formatting, chart scale (Assessment 2)
  web/
    useApiData.ts              generic load hook: loading/error state + stale-response guard
    getErrorMessage.ts
    work-orders/               Assessment 1 UI
    dashboard/                 Assessment 2 UI
  App.tsx                      tab switch between the two assessments
mobile/                        Expo (React Native) app: separate package.json, not in the web build
  App.tsx                      two tabs + mock API mode bar
  metro.config.js              lets the app import ../src with a single React copy
  components/                  Chip, StateMessage (loading / error / empty)
  work-orders/                 WorkOrdersScreen (FlatList, search, chips, approve), WorkOrderRow
  dashboard/                   DashboardScreen, KpiCard, TrendChart (react-native-svg), ActivityRow
docs/                          written answers for the discussion / review sections
```

**Layers:** `shared/` (data + rules, no UI) → hooks (state) → page component (wires state to UI) → small presentational components. Each layer only knows about the one below it.

**State management:** plain React. `useState` for screen-local state, custom hooks (`useApiData`, `useWorkOrders`) for loading and actions, and `useMemo` for derived lists. No Redux: nothing is shared across screens, so a global store would add ceremony without benefit. The API layer is already isolated in `shared/`, so moving to RTK Query later would be a small change.

---

## Assessment 1: Work Order Approval Workflow

### Requirements

- [x] Work orders in a table (becomes stacked cards below 640px)
- [x] Search by work order number **or** asset name: case-insensitive, extra spaces ignored
- [x] Filter by status (All / Pending / Approved / Completed)
- [x] Priority and status as badges with text + colour (not colour alone)
- [x] **Approve** only on `Pending` rows
- [x] Approve → status becomes `Approved`, through a mock API
- [x] Empty result state with **Clear filters**

### Edge cases handled

- **Double-click on Approve** sends only one request (a ref guard, plus the button is disabled while saving).
- Per-row "Approving…" state. Other rows stay usable.
- **Success message** after approving. Without it, under the "Pending" filter the row just disappears and the user can't tell if it worked.
- **Failed approval** names the work order and keeps it `Pending` (UI updates only after the server confirms).
- The server also rejects approving a non-Pending order (the UI hiding the button isn't enough on its own).
- Load error with **Try again**. Stale or late responses are ignored (retry race, switching tabs mid-load).
- "No results for your filters" vs "no work orders at all" are different messages.
- Long asset names wrap on mobile instead of overflowing.

### Key decisions

1. **One source of truth for statuses:** an `as const` array. The type is derived from it, and the dropdown reads it.
2. **Derived data isn't stored:** the filtered list is computed with `useMemo`.
3. **Immutable updates + functional `setState`:** these are exactly the bugs in the Section 4 snippet.
4. **Update after server confirmation**, not optimistically, because approval is a business decision (see the debugging doc for the trade-off).
5. **snake_case fields kept** to match the API payload. In a larger app I'd map to camelCase at the API boundary.

**Written sections:** [React Native](docs/assessment-1-react-native.md) · [Debugging exercise](docs/assessment-1-debugging.md)

---

## Assessment 2: Facility Performance Dashboard

### Requirements

- [x] KPI cards: Total Assets, Active, Completed, Pending Work Orders, Critical Alerts
- [x] Date-wise **line graph**, two series (Created / Completed), values exactly as supplied
- [x] X-axis = Date, Y-axis = Number of Work Orders, with axis titles
- [x] Legend + tooltip showing the date and both values
- [x] Recent activities with status filter (with counts)
- [x] Data loaded from a mock API function
- [x] Loading (skeleton), error (with retry) and empty states
- [x] Responsive dashboard and graph

### Chart details

Hand-built SVG (`WorkOrderTrendChart.tsx`), commented step by step:

- Redraws at the **measured container width** (`ResizeObserver`), so text stays sharp and the right size. It doesn't scale like a stretched image.
- Y-axis uses "nice" round ticks (`chartScale.ts`), always with headroom above the highest point.
- On narrow screens, x labels are thinned automatically (every 2nd date). The y-axis title stays "Number of Work Orders", as the brief specifies.
- Tooltip follows the mouse, a touch drag, **or the keyboard** (focus the chart, then use ← → Home End). It flips at the left/right edges so it's never cut off.
- Completed is **dashed**, Created is solid, so the chart doesn't rely on colour alone.
- Screen readers get a summary label, live announcements of the active day, and a hidden data table.

### Edge cases handled

- **Timezone date shift:** dates are never parsed with `new Date("YYYY-MM-DD")`, which would show 05 Dec in the Americas. Tested with a US timezone.
- Dates sorted ascending on a **copy**. Values are never changed.
- Empty data (no division by zero, no `log10(0)`), a single data point, all-zero values.
- Invalid KPI numbers show "—" instead of `NaN`.
- A missing chart value leaves a **gap** in the line (not a fake 0) and shows "—" in the tooltip, on web and mobile.
- The tooltip moves beside the point when there's no room above it, so it never covers the card title.
- No horizontal page scroll at 360px (tested).

**Written sections:** [React Native](docs/assessment-2-react-native.md) · [AI code review](docs/assessment-2-ai-review.md)

---

## How I built this with AI

The brief says: *"Use AI as an engineering assistant; validate and take ownership."* That's how I worked. I built this project with **Claude as a pair programmer**, in a plan-first loop:

1. **Spec and rules.** I described what to build and the rules: only the brief's technologies, readable and maintainable code, and every requirement in the brief covered.
2. **Plan first.** Before any code, I asked for a proper plan: structure, approach and trade-offs.
3. **Review the plan.** Where the plan didn't fit, I sent it back and changed it. Nothing was built until I approved it.
4. **Implement.** Claude implemented the approved plan.
5. **Review the result.** I reviewed the output and sent back what didn't meet my standard.
6. **Test by hand.** I tested on web and on my phone.
7. **Repeat** for each feature or fix.

**Key decisions, and why:**
- **Only the brief's technologies.** I set this as a hard rule: React, TypeScript, React Native, nothing else. So the line chart is drawn in SVG, with its maths in shared functions that the phone chart reuses. In production I'd swap in a library like Recharts; the trade-off is written up in the review doc.
- **No Redux.** I questioned whether this needed Redux Toolkit. Every piece of state belongs to a single screen, so local state plus two custom hooks is simpler and easier to follow. Because the API layer is already separate, moving to RTK Query later would be a small change.
- **"It works" isn't "done".** After the first working version, I asked for a dedicated hunt for commonly missed edge cases. That caught real bugs, such as dates showing a day early for US users and a double-click sending two approvals. I then had an independent second review run on the finished code. It found 4 more bugs the first pass missed, and I decided which suggestions to accept and which to reject.
- **Prove the code sharing, don't just describe it.** The brief asks for one small React Native component. I went further: a runnable Expo app that imports the web app's actual hooks, rules and API. Only the screens are rewritten, so the "share logic, rewrite views" claim in the docs is demonstrated, not theoretical.

The architecture, the trade-offs and the final calls are mine. The AI's speed let me spend my time on planning, decisions, edge cases and testing instead of typing.

### What I used the AI for

- Generating the implementation from my specs, for both assessments and the Expo app, and drafting the written sections, which I then had rewritten in plain language.
- Running automated checks: strict TypeScript for web and mobile (no `any`), production builds, mobile bundles for Android and web (confirming only one copy of React is bundled), and scripted browser tests at desktop and 360px width, in a US timezone and in every mock API mode.
- Proposing fixes for the bugs it found. I reviewed each one before it went in, and rejected some (see the review doc).

### Bugs caught by this process (plan → review → test)

- Dates showing a day early in the Americas (`new Date("YYYY-MM-DD")` is read as UTC).
- A late response overwriting newer data (retry and tab-switch race).
- A double-click sending two approvals.
- The chart tooltip vanishing on touch screens, and later covering the card title at the peak.
- The page scrolling sideways on phones (a hidden table).
- A missing chart value drawn as a fake 0 (now a gap).
- The loading message hidden from screen readers, and a skipped heading level.
- On mobile, an Approve button that couldn't be tapped (its row was a disabled `Pressable`).

### How I validated it myself (manual testing)

Automated checks aren't enough on their own, so I tested both apps by hand:

- **Web:** ran it locally in my browser and went through every flow in both assessments: search, filters, approve, the chart tooltip and the activity filter, plus every mock API mode (slow, empty, error, save-error).
- **Mobile:** installed **Expo Go** on my phone, scanned the QR code, and tested both tabs on a real device: search, filter chips, approve with the confirm dialog, pull-to-refresh, the KPI grid, tapping and dragging on the chart, and the mock API modes.
- Went through every file with a visual map of the architecture and data flows, so I can explain each decision and the alternatives I rejected.

Full detail of each AI suggestion and my decision: [`docs/assessment-2-ai-review.md`](docs/assessment-2-ai-review.md). The Assessment 1 debugging fix is the same pattern the real `useWorkOrders` hook uses: [`docs/assessment-1-debugging.md`](docs/assessment-1-debugging.md).

## What I'd add with more time

Kept out of this submission on purpose, to stay within the brief. This is the order I'd take them in:

**Quality**
- **Unit tests** for the pure functions in `shared/` (filtering, date formatting, y-axis scale, the chart's gap handling), and **component tests** for approving and the chart tooltip.
- **End-to-end tests** (Playwright) for the main flows, plus **CI** (GitHub Actions) that runs the type-check, tests and build on every push.

**UI at scale**
- **A design system / component library**, for example Tailwind CSS with shadcn/ui on web. This screen is small enough for plain CSS, but across a multi-module product, shared components and design tokens (colours, spacing, type) keep every screen consistent and faster to build. The same tokens can drive the React Native styles.
- **A chart library** (Recharts on web, Victory Native on mobile) once there are several charts, replacing the hand-built SVG.
- **Dark mode**, using those tokens.

**Data**
- **TanStack Query** (or RTK Query) for caching, background refresh and retries once there's a real backend.
- **Runtime validation** of API responses (e.g. Zod), so bad data is caught where it enters the app.
- If a reload fails, **keep showing the last good data** with an error banner, instead of replacing the screen.
- **Pagination or virtualised rows** for long work-order lists.

**Mobile**
- **React Navigation** with a work-order detail screen and deep links (the design is in the React Native doc).
- A confirmation step before approving **on web too** (mobile already asks).

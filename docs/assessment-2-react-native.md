# Assessment 2, Section 3: The Dashboard in React Native

## In short

- On a phone, the dashboard becomes **one scrolling page**: KPI cards (2 per row), then the chart, then recent activities.
- For charts in a real app I'd use **Victory Native**. The demo uses **react-native-svg** because it works inside Expo Go with no extra setup.
- Data loading, the KPI rules, number and date formatting, and the chart maths are **shared with the web app**. Only the drawing is new.
- **You can try it:** the Expo app in [`mobile/`](../mobile) has a Dashboard tab. The README explains how to open it on your phone.

---

## 1. Which parts, and how is the screen laid out?

Top to bottom, inside one **`ScrollView`** (a scrolling container):

1. **Facility name.**
2. **KPI cards, 2 per row.** The 5 cards wrap into rows of 2, 2 and 1 (`flexWrap: "wrap"`, each card about half the width). On a tablet the same idea could show 3 or 5 per row.
3. **Chart card.** Legend, a line showing the values you tapped, the chart itself, and the axis titles.
4. **Recent activities.** A sideways-scrolling row of filter chips (All, Open, Pending, Completed, each with a count), then the activity rows.

Pull the page down to reload. Loading, error ("Try again") and empty states use one shared message component, so they look consistent.

**One thing to avoid:** putting a scrolling list (`FlatList`) inside a scrolling page (`ScrollView`). React Native warns about it, and the list loses its "only draw what's visible" speed-up. With 3 activities, a simple loop inside the page is fine. With hundreds, I'd make the **whole screen one `FlatList`**, with the cards and chart as its header.

| On the web | On the phone |
|---|---|
| CSS grid that fits as many cards as there's room for | `flexWrap`: 2 per row |
| Filter buttons | `Pressable` chips that tell screen readers which one is selected |
| Grey "skeleton" boxes while loading | A spinner with "Loading dashboard…" |
| "Try again" button | The same, plus pull-to-refresh |
| Tooltip on mouse hover | Tooltip on **tap or drag** (phones have no hover) |

**Where to see it:** [`DashboardScreen.tsx`](../mobile/dashboard/DashboardScreen.tsx), [`KpiCard.tsx`](../mobile/dashboard/KpiCard.tsx) (the small exercise the brief asks for), [`ActivityRow.tsx`](../mobile/dashboard/ActivityRow.tsx) (the brief's other option) and [`TrendChart.tsx`](../mobile/dashboard/TrendChart.tsx).

---

## 2. Which chart library, and why?

### For a real app: Victory Native

- It draws with **Skia**, a fast graphics engine that uses the phone's GPU, so dragging across the chart stays smooth.
- **Tap and drag to see a day's values** is built in, which is exactly what this chart needs.
- Line charts with two lines, axes and custom tooltips work out of the box.
- It's actively maintained, and a web version of Victory exists, so the ideas carry over.
- **Downside:** it needs three extra native libraries (Skia, Reanimated, Gesture Handler). Most production apps already have the last two.

### What the demo uses: react-native-svg

The demo draws the chart itself with **react-native-svg**, the phone version of SVG drawing. Three reasons:

- It's **built into Expo Go**, so a reviewer can scan the QR code and it just works, with no extra native setup.
- It uses the **same steps and the same maths** as the web chart: sort the dates, pick the y-axis numbers, then turn values into positions. That shows how much is shared.
- For a 7-day chart, it's the lightest option.

If the app grew more charts, I'd switch to Victory Native for the reasons above.

### A simpler alternative

**react-native-gifted-charts** is quicker to set up and has a built-in tooltip, but it's less flexible and less smooth with lots of data.

---

## 3. What can web and mobile share?

Everything except drawing the screen. It's in `src/shared/dashboard/`, plain TypeScript with no web-only or phone-only code:

| What | Example | File |
|---|---|---|
| **Types** | `DashboardResponse`, `RecentActivity` | `types.ts` |
| **API call** | `fetchDashboard()` | `api.ts` |
| **Which KPI cards to show** | `getKpis()`: the 5 cards, their labels, order and colour. Critical Alerts is red only when above 0. | `logic.ts` |
| **Formatting** | `formatCount` (1250 → "1,250", broken numbers → "—"), `formatShortDate` ("2026-12-06" → "06 Dec") | `logic.ts` |
| **Sorting and filtering** | `sortByDateAscending`, `filterActivities`, `sortActivitiesNewestFirst` | `logic.ts` |
| **Chart maths** | `getYAxisScale`: picks round y-axis numbers like 0, 10, 20, 30 | `chartScale.ts` |

The **`useApiData` hook** (loads data and handles loading and errors) is shared too. The phone screen imports the **same file** as the web page.

Because of this, the web and phone apps **can't show different numbers or dates**: both go through the same functions. The date functions also never use `new Date("2026-12-06")`, which would show the wrong day for people in the Americas.

**In a bigger project:** a monorepo with a shared package used by both apps. For loading data I'd use a library like TanStack Query on both platforms, for caching and automatic retries.

---

## 4. How do you keep the chart readable on a small screen?

- **Fewer date labels.** If labels would overlap, show every second one (06, 08, 10, 12 Dec). The phone chart does this automatically based on its width.
- **Fewer y-axis numbers.** 0, 10, 20, 30 on a phone instead of 0, 5, 10…30 on the web.
- **Tap instead of hover.** Tap or drag across the chart to pick a day. The tooltip sits **beside** the dashed guide line, so it never hides the points you picked. A text line above the chart repeats the values.
- **Not just colour.** Completed is a dashed line and Created is solid, so colour-blind users can tell them apart.
- **Legend above the chart**, wrapping onto two lines if needed, never squeezed beside it.
- **Short titles.** Long axis titles go below the chart instead of being squeezed in sideways.
- **Longer periods** (30+ days): let the chart scroll sideways, or show weekly totals, rather than squeezing 30 labels in.
- **Turning the phone sideways** gives a wider chart, because the chart measures its own width (`onLayout`).
- **Screen readers.** The chart has a spoken summary, and the activity list is readable on its own.

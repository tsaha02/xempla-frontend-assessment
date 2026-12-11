# Assessment 1, Section 3: The Work Order screen in React Native

## In short

- The phone version uses the **same logic** as the web version. Only the **screen** is rebuilt with React Native parts.
- Web parts map to phone parts: the table becomes a scrolling list, the dropdown becomes tap-able "chips", and buttons become `Pressable`.
- On a phone you need bigger tap areas, a "are you sure?" step before approving, and care with the keyboard.
- **You can try it:** the Expo app in [`mobile/`](../mobile) has a Work Orders tab. The README explains how to open it on your phone with the Expo Go app.

---

## 1. Which React Native parts replace the web parts?

React Native has no HTML. Instead of `<div>`, `<button>` and CSS, it has its own building blocks. This is how each part of the web screen maps across:

| On the web | On the phone | Why |
|---|---|---|
| A `<table>` with rows | **`FlatList`**: a scrolling list that shows one `WorkOrderRow` per work order | `FlatList` only draws the rows you can see, so it stays fast even with thousands of items. |
| A search `<input>` | **`TextInput`** | Small settings help on a phone: no auto-correct, and capital letters by default, because WO numbers are uppercase. |
| A status `<select>` dropdown | A row of **chips** (All, Pending, Approved, Completed) | All options are visible and one tap away. A dropdown needs two taps. |
| A `<button>` | **`Pressable`** | It looks pressed while your finger is on it, and `hitSlop` makes the tap area bigger than the button itself. |
| A CSS file | **`StyleSheet.create`** | Styles are written in JavaScript. |
| "Loading…" text | **`ActivityIndicator`** (a spinner) | Plus **pull-to-refresh**: drag the list down to reload. |
| An empty-state message | The list's **`ListEmptyComponent`** | The list shows it automatically when there are no rows. |

**Where to see it:** [`WorkOrdersScreen.tsx`](../mobile/work-orders/WorkOrdersScreen.tsx) (the screen) and [`WorkOrderRow.tsx`](../mobile/work-orders/WorkOrderRow.tsx) (one row with its Approve button, which is the small exercise the brief asks for).

---

## 2. How would tapping a work order open a detail screen?

I'd use **React Navigation**, the standard navigation library for React Native. It keeps a "stack" of screens: tapping a row puts the detail screen on top, and Back takes it off.

```tsx
// The list of screens, and what each one needs to open.
type RootStackParamList = {
  WorkOrderList: undefined;                 // needs nothing
  WorkOrderDetail: { workOrderId: number }; // needs the id
};

// When a row is tapped:
navigation.navigate("WorkOrderDetail", { workOrderId: order.id });
```

Three decisions:

1. **Send only the id, not the whole work order.** The detail screen then loads the latest version itself, so it never shows out-of-date data. It also makes links like `myapp://work-orders/1003` work, since a link can only carry the id.
2. **Type the screen list.** TypeScript then complains if someone opens the detail screen without an id.
3. **Keep the list up to date.** If the user approves on the detail screen and goes back, the list must show "Approved". Either both screens read the same shared data, or the list reloads when it comes back into view (`useFocusEffect`).

The demo app has no detail screen. It's left out on purpose to keep the demo small, and this section describes how it would be added.

---

## 3. What can web and mobile share?

Anything that isn't drawing the screen. All of it is in `src/shared/`, which is plain TypeScript with no web-only or phone-only code:

| What | Example | File |
|---|---|---|
| **Types**: the shape of the data | `WorkOrder`, `WorkOrderStatus` | `types.ts` |
| **Business rules** | `canApprove`: only Pending work orders get an Approve button | `logic.ts` |
| **Validation rules** | The same rule is checked again by the API: `approveWorkOrder` rejects a work order that isn't Pending (for example, if another user already approved it). Both apps rely on that one server-side check. | `api.ts` |
| **Search and filter** | `filterWorkOrders`: matches the WO number or asset name, ignoring case and extra spaces | `logic.ts` |
| **API calls** | `fetchWorkOrders`, `approveWorkOrder` | `api.ts` |

The **`useWorkOrders` hook** is shared too. A hook is a reusable piece of React logic. This one loads the list, approves a work order, stops double-clicks and shows success or error messages. It only uses React itself, not the browser, so the phone screen imports the **same file** as the web page. Nothing is copied.

**Not shared:** the screens and styles, because HTML/CSS and React Native's parts are different. Trying to share screens usually costs more than it saves.

**In a bigger project** the shared folder would become its own package inside one repository (a "monorepo"), used by both the web app and the mobile app. Things that differ per platform, like the server address or where the login token is stored, are passed in from outside, so the shared code stays the same.

---

## 4. What's different about a phone?

- **No room for a table.** Five columns don't fit, so each work order becomes a card: number and asset on the left, badges below, Approve on the right.
- **Fingers, not a mouse.** Buttons need to be at least about 44×44 points (Apple's guideline; Android's is similar). `hitSlop` makes the touch area bigger without making the button look bigger.
- **No hover.** Feedback comes from the pressed look instead.
- **Accidental taps.** It's easy to tap the wrong thing on a phone, so the app asks "Approve WO-1001?" before approving.
- **The keyboard.** It can cover the screen. The list is set up so tapping a row works on the first tap even while the keyboard is open.
- **Screen readers.** VoiceOver (iPhone) and TalkBack (Android) read the labels I add, for example "Approve WO-1001, button, busy" while saving.
- **Swipe to approve?** It's a common phone pattern, but I'd keep the visible button, because people often don't discover swipe actions.
- **Bad connections.** These are more common on phones. Show a clear error with "Try again", and only show "Approved" once the server has confirmed it.

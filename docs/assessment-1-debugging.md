# Assessment 1, Section 4: Fixing the buggy approve code

## In short

The code tries to approve a work order by **changing React's data directly**. React doesn't notice that kind of change, so the screen may not update. There are also no types, no server call, and no handling for slow or failed requests. The fix is to build a **new** list instead of editing the old one, always work from the latest data, and save to the server first.

---

## The code from the brief

```ts
const [workOrders, setWorkOrders] = useState([]);

const filteredOrders = workOrders.filter(
  (item) => item.status === "Pending"
);

const approveWorkOrder = (id) => {
  workOrders.map((item) => {
    if (item.id === id) {
      item.status = "Approved";
    }
  });
  setWorkOrders(workOrders);
};
```

---

## What's wrong, in plain words

**1. It edits React's data directly.**
`item.status = "Approved"` changes the object that React is holding. React expects you to treat its data as read-only and hand it a *new* version. Editing in place causes hard-to-find bugs, for example other parts of the screen showing old values.

**2. `map` is used but its result is thrown away.**
`map` builds a *new* list, but nothing uses that list. The code only "works" because of problem 1.

**3. React is handed the same list it already has.**
`setWorkOrders(workOrders)` passes the *same* list back. React checks "is this the same list as before?", sees yes, and **may skip updating the screen**. The data says "Approved", but the screen can still say "Pending". This is the most visible bug.

**4. It can use out-of-date data.**
The function uses whatever `workOrders` was when it was created. If two approvals happen close together, the second can be built from an old list and undo the first.

**5. No types.**
`useState([])` and `(id)` have no TypeScript types. Typos like `"Aproved"` or passing the wrong kind of id aren't caught. In strict TypeScript this code doesn't even compile.

**6. Nothing is saved, and nothing handles waiting or failing.**
There's no server call, so "Approved" is only on screen and is lost on refresh. There's no "saving…" state, so the user can click twice. If saving failed, nobody would know.

**7. (Small) The filter is fixed to "Pending".**
It ignores whatever filter the user picked. Calculating the filtered list from the data, instead of storing it, is the right idea though.

---

## The fixed version

This is the same pattern as the real code in [`useWorkOrders.ts`](../src/web/work-orders/useWorkOrders.ts), slightly shortened:

```ts
// Problem 5: types. "status" can only be one of these three words.
type WorkOrderStatus = "Pending" | "Approved" | "Completed";

interface WorkOrder {
  id: number;
  wo_number: string;
  asset_name: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: WorkOrderStatus;
}

const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
const [approvingIds, setApprovingIds] = useState<number[]>([]); // rows being saved
const [notice, setNotice] = useState<Notice | null>(null);      // success / error message
const approvingIdsRef = useRef(new Set<number>());              // instant double-click guard

// Problem 7: calculated from the user's choices, not stored, not fixed to "Pending".
const visibleOrders = useMemo(
  () => filterWorkOrders(workOrders, searchText, statusFilter),
  [workOrders, searchText, statusFilter],
);

async function approve(order: WorkOrder) {
  const { id, wo_number } = order;
  if (approvingIdsRef.current.has(id)) return;   // Problem 6: block a second click
  approvingIdsRef.current.add(id);
  setApprovingIds((current) => [...current, id]); // button shows "Approving…"

  try {
    // Problem 6: save to the server first. It sends back the updated work order.
    const updated = await approveWorkOrder(id);

    // Problems 1–4: "current" is always the latest list (no old data),
    // and map() builds a NEW list with the new work order in it (nothing is edited).
    setWorkOrders((current) =>
      current.map((item) => (item.id === updated.id ? updated : item)),
    );
    setNotice({ type: "success", text: `${wo_number} was approved.` });
  } catch (error) {
    // Problem 6: tell the user, and leave the work order as Pending.
    setNotice({ type: "error", text: `Could not approve ${wo_number}.` });
  } finally {
    // Whatever happened, the button works again.
    approvingIdsRef.current.delete(id);
    setApprovingIds((current) => current.filter((x) => x !== id));
  }
}
```

### Which fix solves which problem

| Problem | Fix |
|---|---|
| 1, 2, 3: edits in place, `map` result unused, same list passed back | `map` builds a **new** list containing a **new** work order, so React sees the change. |
| 4: out-of-date data | `setWorkOrders(current => …)` always receives the latest list. |
| 5: no types | `WorkOrder` type, `useState<WorkOrder[]>`, `id: number`. |
| 6: not saved, no waiting or error handling | Server call first, an "Approving…" state, a double-click guard, and a clear message on success or failure. |
| 7: fixed filter | The list is calculated from the user's search and filter. |

**Why a `ref` for the double-click guard?** State updates only show up on the next screen update. Two very fast clicks can both get in before that. A `ref` changes immediately, so the second click is stopped.

---

## A choice I made: wait for the server

I only show "Approved" **after** the server confirms it. Approving is a business decision, so the screen should never say it happened when it didn't. The short wait is covered by the "Approving…" button.

The other option is an **optimistic update**: show "Approved" straight away, and switch back if the server fails. It feels faster, and it suits low-risk actions like starring an item. If the team preferred it, the change is small: update the list before calling the server, and in the error branch set it back to "Pending".

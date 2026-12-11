import type { StatusFilter, WorkOrder } from "./types";

/**
 * Pure business rules. No React here, so they are easy to test
 * and the mobile app can import the same functions.
 */

export function canApprove(order: WorkOrder): boolean {
  return order.status === "Pending";
}

export function matchesSearch(order: WorkOrder, searchText: string): boolean {
  const query = searchText.trim().toLowerCase();
  if (query === "") return true;

  return (
    order.wo_number.toLowerCase().includes(query) ||
    order.asset_name.toLowerCase().includes(query)
  );
}

export function matchesStatus(order: WorkOrder, statusFilter: StatusFilter): boolean {
  return statusFilter === "All" || order.status === statusFilter;
}

export function filterWorkOrders(
  orders: WorkOrder[],
  searchText: string,
  statusFilter: StatusFilter,
): WorkOrder[] {
  return orders.filter(
    (order) => matchesSearch(order, searchText) && matchesStatus(order, statusFilter),
  );
}

// Returns a NEW array with a NEW object for the changed item.
// The original array and objects are never mutated.
export function replaceWorkOrder(orders: WorkOrder[], updated: WorkOrder): WorkOrder[] {
  return orders.map((order) => (order.id === updated.id ? updated : order));
}

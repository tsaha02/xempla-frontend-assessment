/**
 * Work order domain types.
 *
 * This folder (src/shared) has no React DOM code in it, so the same files
 * can be reused as-is by the React Native app.
 */

// One list of allowed values = one source of truth.
// The type below is derived from it, and the status filter dropdown reads it too,
// so the UI and the type can never drift apart.
export const WORK_ORDER_STATUSES = ["Pending", "Approved", "Completed"] as const;
export const WORK_ORDER_PRIORITIES = ["Low", "Medium", "High", "Critical"] as const;

export type WorkOrderStatus = (typeof WORK_ORDER_STATUSES)[number];
export type WorkOrderPriority = (typeof WORK_ORDER_PRIORITIES)[number];

// Field names are kept in snake_case on purpose: they match the API payload,
// so no mapping layer is needed for this small screen.
export interface WorkOrder {
  id: number; // stable unique key (used for React keys and API calls)
  wo_number: string; // human-readable number (used for search and display)
  asset_name: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
}

// "All" is a UI-only option, so it is not part of WorkOrderStatus.
export type StatusFilter = WorkOrderStatus | "All";

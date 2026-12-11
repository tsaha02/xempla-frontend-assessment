import type { WorkOrderPriority, WorkOrderStatus } from "../../shared/work-orders/types";

// Each badge shows text AND colour, so the meaning does not depend on colour alone.
// The class name is built from the value, e.g. "wo-badge--status-pending".

export function StatusBadge({ status }: { status: WorkOrderStatus }) {
  return (
    <span className={`wo-badge wo-badge--status-${status.toLowerCase()}`}>{status}</span>
  );
}

export function PriorityBadge({ priority }: { priority: WorkOrderPriority }) {
  return (
    <span className={`wo-badge wo-badge--priority-${priority.toLowerCase()}`}>{priority}</span>
  );
}

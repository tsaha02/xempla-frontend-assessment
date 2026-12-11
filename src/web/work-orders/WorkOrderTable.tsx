import { canApprove } from "../../shared/work-orders/logic";
import type { WorkOrder } from "../../shared/work-orders/types";
import { PriorityBadge, StatusBadge } from "./Badges";

interface WorkOrderTableProps {
  orders: WorkOrder[];
  approvingIds: number[];
  onApprove: (order: WorkOrder) => void;
}

export function WorkOrderTable({ orders, approvingIds, onApprove }: WorkOrderTableProps) {
  return (
    <div className="wo-table-wrapper">
      <table className="wo-table">
        <thead>
          <tr>
            <th scope="col">Work Order</th>
            <th scope="col">Asset</th>
            <th scope="col">Priority</th>
            <th scope="col">Status</th>
            <th scope="col">
              <span className="wo-visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const isApproving = approvingIds.includes(order.id);

            return (
              <tr key={order.id}>
                <td data-label="Work Order" className="wo-number">
                  {order.wo_number}
                </td>
                <td data-label="Asset">{order.asset_name}</td>
                <td data-label="Priority">
                  <PriorityBadge priority={order.priority} />
                </td>
                <td data-label="Status">
                  <StatusBadge status={order.status} />
                </td>
                <td className="wo-actions">
                  {canApprove(order) && (
                    <button
                      type="button"
                      className="wo-button"
                      onClick={() => onApprove(order)}
                      disabled={isApproving}
                      aria-label={`Approve ${order.wo_number}`}
                    >
                      {isApproving ? "Approving…" : "Approve"}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

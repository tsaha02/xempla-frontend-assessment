import { useCallback, useRef, useState } from "react";
import { approveWorkOrder, fetchWorkOrders } from "../../shared/work-orders/api";
import { replaceWorkOrder } from "../../shared/work-orders/logic";
import type { WorkOrder } from "../../shared/work-orders/types";
import { getErrorMessage } from "../getErrorMessage";
import { useApiData } from "../useApiData";

export interface Notice {
  type: "success" | "error";
  text: string;
}

/**
 * Owns all work-order state for the screen: loading the list,
 * approving an item, and the loading/error flags for both.
 * Components only receive data and callbacks from here.
 */
export function useWorkOrders() {
  const {
    data: workOrders,
    setData: setWorkOrders,
    isLoading,
    error: loadError,
    reload,
  } = useApiData<WorkOrder[]>(fetchWorkOrders, []);

  // Ids currently being approved, so each row can show its own "Approving…" state.
  const [approvingIds, setApprovingIds] = useState<number[]>([]);

  // Result of the last approval. The success message matters when the
  // "Pending" filter is on: the approved row disappears from the list,
  // so without it the user can't tell whether the approval worked.
  const [notice, setNotice] = useState<Notice | null>(null);

  // Edge case: two very fast clicks can both run before React re-renders and
  // disables the button. A ref updates immediately, so it blocks the second call.
  const approvingIdsRef = useRef(new Set<number>());

  const approve = useCallback(
    async (order: WorkOrder) => {
      const { id, wo_number } = order;
      if (approvingIdsRef.current.has(id)) return;
      approvingIdsRef.current.add(id);

      setNotice(null);
      setApprovingIds((current) => [...current, id]);

      try {
        const updated = await approveWorkOrder(id);
        // Functional update: uses the latest state, not a stale copy captured
        // when this function was created. replaceWorkOrder returns a new array.
        setWorkOrders((current) => replaceWorkOrder(current, updated));
        setNotice({ type: "success", text: `${wo_number} was approved.` });
      } catch (error) {
        const reason = getErrorMessage(error, "Something went wrong.");
        setNotice({ type: "error", text: `Could not approve ${wo_number}. ${reason}` });
      } finally {
        approvingIdsRef.current.delete(id);
        setApprovingIds((current) => current.filter((approvingId) => approvingId !== id));
      }
    },
    [setWorkOrders],
  );

  const dismissNotice = useCallback(() => setNotice(null), []);

  return {
    workOrders,
    isLoading,
    loadError,
    reload,
    approve,
    approvingIds,
    notice,
    dismissNotice,
  };
}

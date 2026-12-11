import { useMemo, useState } from "react";
import { filterWorkOrders } from "../../shared/work-orders/logic";
import type { StatusFilter } from "../../shared/work-orders/types";
import { WorkOrderFilters } from "./WorkOrderFilters";
import { WorkOrderTable } from "./WorkOrderTable";
import { useWorkOrders } from "./useWorkOrders";
import "./workOrders.css";

export function WorkOrdersPage() {
  const {
    workOrders,
    isLoading,
    loadError,
    reload,
    approve,
    approvingIds,
    notice,
    dismissNotice,
  } = useWorkOrders();

  // Filter state lives here (not in the hook) because it is pure UI state.
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  // Derived data is calculated, not stored in state, so it can never go out of sync.
  const visibleOrders = useMemo(
    () => filterWorkOrders(workOrders, searchText, statusFilter),
    [workOrders, searchText, statusFilter],
  );

  const hasActiveFilters = searchText.trim() !== "" || statusFilter !== "All";

  function clearFilters() {
    setSearchText("");
    setStatusFilter("All");
  }

  return (
    <main className="wo-page">
      <header className="wo-header">
        <h1>Work Orders</h1>
        <p>Review work orders and approve the ones that are pending.</p>
      </header>

      <WorkOrderFilters
        searchText={searchText}
        onSearchChange={setSearchText}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      {notice && (
        <div
          className={`wo-alert wo-alert--${notice.type}`}
          // Errors interrupt the screen reader; success messages wait politely.
          role={notice.type === "error" ? "alert" : "status"}
        >
          <span>{notice.text}</span>
          <button type="button" className="wo-link-button" onClick={dismissNotice}>
            Dismiss
          </button>
        </div>
      )}

      {isLoading && <p className="wo-state">Loading work orders…</p>}

      {!isLoading && loadError && (
        <div className="wo-state wo-state--error" role="alert">
          <p>{loadError}</p>
          <button type="button" className="wo-button" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {!isLoading && !loadError && visibleOrders.length === 0 && (
        <div className="wo-state">
          <p>
            {hasActiveFilters
              ? "No work orders match your search or filter."
              : "There are no work orders yet."}
          </p>
          {hasActiveFilters && (
            <button type="button" className="wo-button wo-button--secondary" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      )}

      {!isLoading && !loadError && visibleOrders.length > 0 && (
        <>
          <p className="wo-count" aria-live="polite">
            Showing {visibleOrders.length} of {workOrders.length} work orders
          </p>
          <WorkOrderTable
            orders={visibleOrders}
            approvingIds={approvingIds}
            onApprove={approve}
          />
        </>
      )}
    </main>
  );
}

import { WORK_ORDER_STATUSES, type StatusFilter } from "../../shared/work-orders/types";

interface WorkOrderFiltersProps {
  searchText: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
}

const STATUS_OPTIONS: StatusFilter[] = ["All", ...WORK_ORDER_STATUSES];

export function WorkOrderFilters({
  searchText,
  onSearchChange,
  statusFilter,
  onStatusChange,
}: WorkOrderFiltersProps) {
  return (
    <div className="wo-filters">
      <label className="wo-field">
        <span>Search</span>
        <input
          type="search"
          placeholder="Work order number or asset name"
          value={searchText}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <label className="wo-field">
        <span>Status</span>
        <select
          value={statusFilter}
          // The select only ever contains values from STATUS_OPTIONS, so this cast is safe.
          onChange={(event) => onStatusChange(event.target.value as StatusFilter)}
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status === "All" ? "All statuses" : status}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

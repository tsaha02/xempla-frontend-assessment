import { fetchDashboard } from "../../shared/dashboard/api";
import { getKpis } from "../../shared/dashboard/logic";
import type { DashboardResponse } from "../../shared/dashboard/types";
import { useApiData } from "../useApiData";
import { KpiCard } from "./KpiCard";
import { RecentActivities } from "./RecentActivities";
import { WorkOrderTrendChart } from "./WorkOrderTrendChart";
import "./dashboard.css";

export function DashboardPage() {
  const { data, isLoading, error, reload } = useApiData<DashboardResponse | null>(
    fetchDashboard,
    null,
  );

  return (
    <main className="db-page" aria-busy={isLoading}>
      <header className="db-header">
        <div>
          <h1>Facility Performance</h1>
          {data && <p>{data.facility_name}</p>}
        </div>
      </header>

      {isLoading && <DashboardSkeleton />}

      {!isLoading && error && (
        <div className="db-state db-state--error" role="alert">
          <p>{error}</p>
          <button type="button" className="db-button" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {!isLoading && !error && data && (
        <>
          {/* Visually hidden h2 keeps the heading order h1 → h2 → h3 for screen readers. */}
          <section aria-labelledby="kpi-title" className="db-kpi-grid">
            <h2 id="kpi-title" className="visually-hidden">
              Key performance indicators
            </h2>
            {getKpis(data).map((kpi) => (
              <KpiCard key={kpi.key} label={kpi.label} value={kpi.value} tone={kpi.tone} />
            ))}
          </section>

          <div className="db-main-grid">
            <section className="db-card db-card--chart" aria-labelledby="trend-title">
              <div className="db-card__header">
                <h2 id="trend-title">Work Orders: Created vs Completed</h2>
                <span className="db-card__subtitle">Daily, last 7 days</span>
              </div>
              {data.daily_work_orders.length > 0 ? (
                <WorkOrderTrendChart data={data.daily_work_orders} />
              ) : (
                <p className="db-empty">No work order data for this period.</p>
              )}
            </section>

            <RecentActivities activities={data.recent_activities} />
          </div>
        </>
      )}
    </main>
  );
}

/** Grey placeholder blocks shaped like the real layout, shown while loading. */
function DashboardSkeleton() {
  return (
    <>
      {/* Outside the aria-hidden block, so screen readers DO hear it. */}
      <p className="visually-hidden" role="status">
        Loading dashboard…
      </p>
      <div aria-hidden="true">
        <div className="db-kpi-grid">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="db-skeleton db-skeleton--kpi" />
          ))}
        </div>
        <div className="db-main-grid">
          <div className="db-skeleton db-skeleton--chart" />
          <div className="db-skeleton db-skeleton--chart" />
        </div>
      </div>
    </>
  );
}

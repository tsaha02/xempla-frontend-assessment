import { useMemo, useState } from "react";
import {
  countActivitiesByStatus,
  filterActivities,
  formatLongDate,
  sortActivitiesNewestFirst,
} from "../../shared/dashboard/logic";
import {
  ACTIVITY_STATUSES,
  type ActivityStatusFilter,
  type RecentActivity,
} from "../../shared/dashboard/types";

const FILTER_OPTIONS: ActivityStatusFilter[] = ["All", ...ACTIVITY_STATUSES];

export function RecentActivities({ activities }: { activities: RecentActivity[] }) {
  const [statusFilter, setStatusFilter] = useState<ActivityStatusFilter>("All");

  const visibleActivities = useMemo(
    () => sortActivitiesNewestFirst(filterActivities(activities, statusFilter)),
    [activities, statusFilter],
  );

  return (
    <section className="db-card" aria-labelledby="activities-title">
      <div className="db-card__header">
        <h2 id="activities-title">Recent Activities</h2>
      </div>

      {/* Toggle buttons: aria-pressed tells screen readers which one is selected.
          Hidden when there is nothing to filter. */}
      {activities.length > 0 && (
        <div className="db-filter" role="group" aria-label="Filter activities by status">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className="db-filter__chip"
              aria-pressed={statusFilter === option}
              onClick={() => setStatusFilter(option)}
            >
              {option} <span className="db-filter__count">{countActivitiesByStatus(activities, option)}</span>
            </button>
          ))}
        </div>
      )}

      {activities.length === 0 ? (
        <p className="db-empty">No recent activity yet.</p>
      ) : visibleActivities.length === 0 ? (
        <div className="db-empty">
          <p>No {statusFilter.toLowerCase()} activities.</p>
          <button type="button" className="db-link-button" onClick={() => setStatusFilter("All")}>
            Show all activities
          </button>
        </div>
      ) : (
        <ul className="db-activity-list">
          {visibleActivities.map((activity) => (
            <li key={activity.id} className="db-activity">
              <div>
                <p className="db-activity__title">{activity.title}</p>
                <time className="db-activity__date" dateTime={activity.date}>
                  {formatLongDate(activity.date)}
                </time>
              </div>
              <span className={`db-status db-status--${activity.status.toLowerCase()}`}>
                {activity.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

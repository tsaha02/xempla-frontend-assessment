import { useMemo, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { fetchDashboard } from "../../src/shared/dashboard/api";
import {
  countActivitiesByStatus,
  filterActivities,
  getKpis,
  sortActivitiesNewestFirst,
} from "../../src/shared/dashboard/logic";
import {
  ACTIVITY_STATUSES,
  type ActivityStatusFilter,
  type DashboardResponse,
} from "../../src/shared/dashboard/types";
// The SAME loading hook the web dashboard uses (loading, error, stale-response guard).
import { useApiData } from "../../src/web/useApiData";
import { Chip } from "../components/Chip";
import { StateMessage } from "../components/StateMessage";
import { colors } from "../theme";
import { ActivityRow } from "./ActivityRow";
import { KpiCard } from "./KpiCard";
import { TrendChart } from "./TrendChart";

const FILTER_OPTIONS: ActivityStatusFilter[] = ["All", ...ACTIVITY_STATUSES];

/**
 * Mobile version of Assessment 2: one vertical scroll with
 * KPI grid → chart → recent activities. Data and rules are shared with web.
 */
export function DashboardScreen() {
  const { data, isLoading, error, reload } = useApiData<DashboardResponse | null>(fetchDashboard, null);
  const [statusFilter, setStatusFilter] = useState<ActivityStatusFilter>("All");

  const activities = data?.recent_activities ?? [];
  const visibleActivities = useMemo(
    () => sortActivitiesNewestFirst(filterActivities(activities, statusFilter)),
    [activities, statusFilter],
  );

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      // Pull down to reload. Only shows the spinner when there is data to refresh.
      refreshControl={<RefreshControl refreshing={isLoading && data !== null} onRefresh={reload} />}
    >
      <Text style={styles.facility}>{data?.facility_name ?? " "}</Text>

      {isLoading && data === null && <StateMessage kind="loading" message="Loading dashboard…" />}

      {!isLoading && error && (
        <StateMessage kind="error" message={error} actionLabel="Try again" onAction={reload} />
      )}

      {!error && data && (
        <>
          {/* KPI grid: 2 cards per row (5 cards → 2, 2, 1). */}
          <View style={styles.kpiGrid}>
            {getKpis(data).map((kpi) => (
              <View key={kpi.key} style={styles.kpiCell}>
                <KpiCard label={kpi.label} value={kpi.value} tone={kpi.tone} />
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Work Orders: Created vs Completed</Text>
            <Text style={styles.cardSubtitle}>Daily, last 7 days</Text>
            {data.daily_work_orders.length > 0 ? (
              <TrendChart data={data.daily_work_orders} />
            ) : (
              <Text style={styles.empty}>No work order data for this period.</Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Recent Activities</Text>

            {activities.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {FILTER_OPTIONS.map((option) => (
                  <Chip
                    key={option}
                    label={option}
                    count={countActivitiesByStatus(activities, option)}
                    selected={statusFilter === option}
                    onPress={() => setStatusFilter(option)}
                  />
                ))}
              </ScrollView>
            )}

            {/* Only a few items, so a plain map is fine here. A FlatList inside
                this ScrollView would trigger a warning and lose virtualisation. */}
            {activities.length === 0 ? (
              <Text style={styles.empty}>No recent activity yet.</Text>
            ) : visibleActivities.length === 0 ? (
              <Text style={styles.empty}>No {statusFilter.toLowerCase()} activities.</Text>
            ) : (
              visibleActivities.map((activity) => <ActivityRow key={activity.id} activity={activity} />)
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 14,
    padding: 16,
    paddingBottom: 32,
  },
  facility: {
    fontSize: 15,
    color: colors.textMuted,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  kpiCell: {
    width: "48.5%",
  },
  card: {
    padding: 14,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  cardSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 10,
  },
  chips: {
    gap: 8,
    paddingVertical: 10,
  },
  empty: {
    paddingVertical: 24,
    textAlign: "center",
    color: colors.textMuted,
  },
});

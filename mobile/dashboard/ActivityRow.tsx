import { StyleSheet, Text, View } from "react-native";
import { formatLongDate } from "../../src/shared/dashboard/logic";
import type { ActivityStatus, RecentActivity } from "../../src/shared/dashboard/types";
import { colors } from "../theme";

// Record<ActivityStatus, …>: TypeScript complains if a status is missing.
const STATUS_COLORS: Record<ActivityStatus, { background: string; text: string }> = {
  Open: { background: "#dbeafe", text: "#1e40af" },
  Pending: { background: "#fef3c7", text: "#92400e" },
  Completed: { background: "#dcfce7", text: "#166534" },
};

/** One recent-activity line: title, date and a status badge. */
export function ActivityRow({ activity }: { activity: RecentActivity }) {
  const badge = STATUS_COLORS[activity.status];

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${activity.title}, ${formatLongDate(activity.date)}, ${activity.status}`}
    >
      <View style={styles.info}>
        <Text style={styles.title}>{activity.title}</Text>
        {/* Same date formatting as web: no new Date(), so no timezone shift. */}
        <Text style={styles.date}>{formatLongDate(activity.date)}</Text>
      </View>
      <View style={[styles.badge, { backgroundColor: badge.background }]}>
        <Text style={[styles.badgeText, { color: badge.text }]}>{activity.status}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  date: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
});

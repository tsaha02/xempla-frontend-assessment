/**
 * React Native KPI card (Assessment 2, Section 3), used by DashboardScreen.
 * It reuses the shared formatting and KPI definitions (getKpis, formatCount),
 * so web and mobile always show the same numbers.
 */
import { StyleSheet, Text, View } from "react-native";
import { formatCount, type KpiTone } from "../../src/shared/dashboard/logic";

interface KpiCardProps {
  label: string;
  value: number;
  tone: KpiTone;
}

// Record<KpiTone, …> makes TypeScript complain if a tone is missing.
const TONE_COLORS: Record<KpiTone, string> = {
  neutral: "#94a3b8",
  info: "#2563eb",
  success: "#16a34a",
  warning: "#d97706",
  danger: "#dc2626",
};

export function KpiCard({ label, value, tone }: KpiCardProps) {
  const formatted = formatCount(value);

  return (
    <View
      style={[styles.card, { borderTopColor: TONE_COLORS[tone] }]}
      // Read as one item: "Critical Alerts, 4"
      accessible
      accessibilityLabel={`${label}, ${formatted}`}
    >
      <Text style={styles.label} numberOfLines={2}>
        {label}
      </Text>
      <Text
        style={[styles.value, tone === "danger" && styles.valueDanger]}
        // Large numbers shrink to fit instead of being cut off on small phones.
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {formatted}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, // share the row equally with the other card in a 2-column grid
    minHeight: 96,
    padding: 14,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#e2e8f0",
    borderTopWidth: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 6,
  },
  value: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0f172a",
    fontVariant: ["tabular-nums"],
  },
  valueDanger: {
    color: "#b91c1c",
  },
});

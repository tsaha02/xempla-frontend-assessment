/**
 * React Native version of one work-order row with its Approve action.
 *
 * Used by WorkOrdersScreen in the Expo app. It imports the same shared
 * business rule (canApprove) and types as the web table, so both platforms
 * decide "who gets an Approve button" in exactly the same way.
 */
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { canApprove } from "../../src/shared/work-orders/logic";
import type {
  WorkOrder,
  WorkOrderPriority,
  WorkOrderStatus,
} from "../../src/shared/work-orders/types";

interface WorkOrderRowProps {
  order: WorkOrder;
  isApproving: boolean;
  onApprove: (order: WorkOrder) => void;
}

// The row itself is a plain View. Wrapping it in a Pressable (e.g. to open a
// detail screen) would need care: a disabled parent Pressable also disables
// the Approve button inside it. A detail screen would add React Navigation.
export function WorkOrderRow({ order, isApproving, onApprove }: WorkOrderRowProps) {
  return (
    // Not grouped as one accessible element: grouping would hide the Approve
    // button from screen readers. Each text is read in order instead.
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.number}>{order.wo_number}</Text>
        <Text style={styles.asset}>{order.asset_name}</Text>
        <View style={styles.badges}>
          <Badge label={order.priority} colors={PRIORITY_COLORS[order.priority]} />
          <Badge label={order.status} colors={STATUS_COLORS[order.status]} />
        </View>
      </View>

      {canApprove(order) && (
        <Pressable
          onPress={() => onApprove(order)}
          disabled={isApproving}
          // Bigger touch area than the visible button, for fingers.
          hitSlop={8}
          style={({ pressed }) => [
            styles.approveButton,
            (pressed || isApproving) && styles.approveButtonDimmed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Approve ${order.wo_number}`}
          accessibilityState={{ disabled: isApproving, busy: isApproving }}
        >
          {isApproving ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.approveText}>Approve</Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

interface BadgeColors {
  background: string;
  text: string;
}

function Badge({ label, colors }: { label: string; colors: BadgeColors }) {
  return (
    <View style={[styles.badge, { backgroundColor: colors.background }]}>
      <Text style={[styles.badgeText, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

// Record<Union, ...> makes TypeScript complain if a status or priority is missing.
const STATUS_COLORS: Record<WorkOrderStatus, BadgeColors> = {
  Pending: { background: "#fef3c7", text: "#92400e" },
  Approved: { background: "#dbeafe", text: "#1e40af" },
  Completed: { background: "#dcfce7", text: "#166534" },
};

const PRIORITY_COLORS: Record<WorkOrderPriority, BadgeColors> = {
  Low: { background: "#f1f5f9", text: "#475569" },
  Medium: { background: "#e0f2fe", text: "#075985" },
  High: { background: "#ffedd5", text: "#9a3412" },
  Critical: { background: "#fee2e2", text: "#991b1b" },
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e2e8f0",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  number: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0f172a",
  },
  asset: {
    fontSize: 14,
    color: "#64748b",
  },
  badges: {
    flexDirection: "row",
    gap: 6,
    marginTop: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  approveButton: {
    minWidth: 92,
    minHeight: 40, // comfortable tap target
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#2563eb",
  },
  approveButtonDimmed: {
    opacity: 0.7,
  },
  approveText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});

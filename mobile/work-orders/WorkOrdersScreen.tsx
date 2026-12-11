import { useMemo, useState } from "react";
import { Alert, FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { filterWorkOrders } from "../../src/shared/work-orders/logic";
import { WORK_ORDER_STATUSES, type StatusFilter, type WorkOrder } from "../../src/shared/work-orders/types";
// The SAME hook the web page uses: loading, approve, double-click guard, notices.
import { useWorkOrders } from "../../src/web/work-orders/useWorkOrders";
import { Chip } from "../components/Chip";
import { StateMessage } from "../components/StateMessage";
import { colors } from "../theme";
import { WorkOrderRow } from "./WorkOrderRow";

const STATUS_OPTIONS: StatusFilter[] = ["All", ...WORK_ORDER_STATUSES];

/**
 * Mobile version of Assessment 1. Only the view is new:
 * data, rules and the approve flow all come from shared code.
 */
export function WorkOrdersScreen() {
  const { workOrders, isLoading, loadError, reload, approve, approvingIds, notice, dismissNotice } =
    useWorkOrders();

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  // Same derived-list approach as web: calculated, never stored.
  const visibleOrders = useMemo(
    () => filterWorkOrders(workOrders, searchText, statusFilter),
    [workOrders, searchText, statusFilter],
  );
  const hasActiveFilters = searchText.trim() !== "" || statusFilter !== "All";

  function clearFilters() {
    setSearchText("");
    setStatusFilter("All");
  }

  // Mobile difference: a stray tap is easy on a phone, so ask before approving.
  // Alert has no buttons on web (Expo web preview), so approve directly there.
  function confirmApprove(order: WorkOrder) {
    if (Platform.OS === "web") {
      approve(order);
      return;
    }
    Alert.alert(`Approve ${order.wo_number}?`, `${order.asset_name} · ${order.priority} priority`, [
      { text: "Cancel", style: "cancel" },
      { text: "Approve", onPress: () => approve(order) },
    ]);
  }

  // Passed as a ready-made element (not a component defined here), so the
  // TextInput keeps focus while typing instead of being re-created.
  const header = (
    <View style={styles.header}>
      <TextInput
        value={searchText}
        onChangeText={setSearchText}
        placeholder="Search WO number or asset"
        placeholderTextColor={colors.textMuted}
        style={styles.search}
        autoCorrect={false}
        autoCapitalize="characters" // WO numbers are uppercase
        clearButtonMode="while-editing" // iOS clear (x) button
        returnKeyType="search"
        accessibilityLabel="Search work orders"
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {STATUS_OPTIONS.map((option) => (
          <Chip
            key={option}
            label={option}
            selected={statusFilter === option}
            onPress={() => setStatusFilter(option)}
          />
        ))}
      </ScrollView>

      {notice && (
        <View
          style={[styles.notice, notice.type === "error" ? styles.noticeError : styles.noticeSuccess]}
          accessibilityRole={notice.type === "error" ? "alert" : undefined}
          accessibilityLiveRegion={notice.type === "error" ? "assertive" : "polite"}
        >
          <Text style={[styles.noticeText, notice.type === "error" ? styles.noticeErrorText : styles.noticeSuccessText]}>
            {notice.text}
          </Text>
          <Pressable onPress={dismissNotice} hitSlop={8} accessibilityRole="button">
            <Text style={styles.dismiss}>Dismiss</Text>
          </Pressable>
        </View>
      )}

      {!isLoading && !loadError && visibleOrders.length > 0 && (
        <Text style={styles.count}>
          Showing {visibleOrders.length} of {workOrders.length} work orders
        </Text>
      )}
    </View>
  );

  function renderEmpty() {
    if (isLoading) return <StateMessage kind="loading" message="Loading work orders…" />;
    if (loadError) {
      return <StateMessage kind="error" message={loadError} actionLabel="Try again" onAction={reload} />;
    }
    if (hasActiveFilters) {
      return (
        <StateMessage
          kind="empty"
          message="No work orders match your search or filter."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      );
    }
    return <StateMessage kind="empty" message="There are no work orders yet." />;
  }

  return (
    // FlatList renders only the rows on screen, so it stays fast with long lists.
    <FlatList
      data={isLoading || loadError ? [] : visibleOrders}
      keyExtractor={(order) => String(order.id)}
      renderItem={({ item }) => (
        <WorkOrderRow
          order={item}
          isApproving={approvingIds.includes(item.id)}
          onApprove={confirmApprove}
        />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={<View style={styles.empty}>{renderEmpty()}</View>}
      contentContainerStyle={styles.content}
      // Tapping a row while the keyboard is open should work on the first tap.
      keyboardShouldPersistTaps="handled"
      // Pull down to reload.
      refreshing={false}
      onRefresh={reload}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
  },
  header: {
    gap: 12,
    padding: 16,
  },
  search: {
    height: 44,
    paddingHorizontal: 14,
    fontSize: 16, // 16+ avoids iOS zooming into the field
    color: colors.text,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  chips: {
    gap: 8,
  },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: 12,
    borderRadius: 8,
  },
  noticeSuccess: { backgroundColor: colors.successBg },
  noticeError: { backgroundColor: colors.dangerBg },
  noticeText: { flex: 1, fontSize: 14 },
  noticeSuccessText: { color: colors.success },
  noticeErrorText: { color: colors.danger },
  dismiss: {
    fontWeight: "600",
    textDecorationLine: "underline",
    color: colors.text,
  },
  count: {
    fontSize: 13,
    color: colors.textMuted,
  },
  empty: {
    paddingHorizontal: 16,
  },
});

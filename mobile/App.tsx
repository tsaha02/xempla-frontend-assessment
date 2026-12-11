import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { getMockMode, MOCK_MODES, setMockMode, type MockMode } from "../src/shared/mockServer";
import { Chip } from "./components/Chip";
import { DashboardScreen } from "./dashboard/DashboardScreen";
import { colors } from "./theme";
import { WorkOrdersScreen } from "./work-orders/WorkOrdersScreen";

/**
 * Mobile app shell: a header, two tabs (one per assessment) and a bar to
 * switch the mock API mode, so loading / error / empty states can be shown
 * on a phone, like the ?mock= links on web.
 *
 * Tabs are simple state instead of React Navigation: two screens with no
 * deep links don't need a navigation library. A work-order detail screen
 * would be the point to add React Navigation (see docs).
 */

const TABS = [
  { key: "work-orders", label: "Work Orders" },
  { key: "dashboard", label: "Dashboard" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function App() {
  const [tab, setTab] = useState<TabKey>("work-orders");
  const [mockMode, setMode] = useState<MockMode>(getMockMode());
  // Changing this key remounts the screen, so it loads again with the new mode.
  const [reloadKey, setReloadKey] = useState(0);

  function changeMockMode(mode: MockMode) {
    setMockMode(mode);
    setMode(mode);
    setReloadKey((key) => key + 1);
  }

  return (
    // SafeAreaProvider + SafeAreaView keep content clear of the notch and home bar.
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar style="dark" />

        <View style={styles.header}>
          <Text style={styles.title}>Xempla Assessment</Text>
          <View style={styles.tabs} accessibilityRole="tablist">
            {TABS.map((item) => {
              const selected = tab === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setTab(item.key)}
                  style={[styles.tab, selected && styles.tabSelected]}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                >
                  <Text style={[styles.tabText, selected && styles.tabTextSelected]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.screen}>
          {tab === "work-orders" ? (
            <WorkOrdersScreen key={`wo-${reloadKey}`} />
          ) : (
            <DashboardScreen key={`db-${reloadKey}`} />
          )}
        </View>

        <SafeAreaView edges={["bottom"]} style={styles.footer}>
          <Text style={styles.footerLabel}>Test API states</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.footerChips}>
            {MOCK_MODES.map((mode) => (
              <Chip key={mode} label={mode} selected={mockMode === mode} onPress={() => changeMockMode(mode)} />
            ))}
          </ScrollView>
        </SafeAreaView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },
  tabs: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 10,
    backgroundColor: colors.background,
  },
  tab: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  tabSelected: {
    backgroundColor: colors.surface,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  tabText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textMuted,
  },
  tabTextSelected: {
    color: colors.primary,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  footer: {
    paddingTop: 8,
    paddingHorizontal: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  footerLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 6,
  },
  footerChips: {
    gap: 8,
    paddingBottom: 8,
  },
});

import { Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../theme";

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  count?: number;
}

/** A pill-shaped filter button. Used for status filters and the mock API mode switch. */
export function Chip({ label, selected, onPress, count }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
      // Screen readers announce it as a button and whether it's selected.
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={4}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>
        {label}
        {count !== undefined && <Text style={styles.count}> {count}</Text>}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textMuted,
  },
  selectedLabel: {
    color: "#ffffff",
  },
  count: {
    fontWeight: "400",
  },
});

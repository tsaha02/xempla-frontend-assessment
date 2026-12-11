import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

interface StateMessageProps {
  kind: "loading" | "error" | "empty";
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** One component for the loading, error and empty states, so they look consistent. */
export function StateMessage({ kind, message, actionLabel, onAction }: StateMessageProps) {
  return (
    <View
      style={[styles.box, kind === "error" && styles.errorBox]}
      // Errors are announced to screen readers right away.
      accessibilityRole={kind === "error" ? "alert" : undefined}
      accessibilityLiveRegion={kind === "error" ? "assertive" : "polite"}
    >
      {kind === "loading" && <ActivityIndicator color={colors.primary} />}
      <Text style={[styles.message, kind === "error" && styles.errorText]}>{message}</Text>
      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 36,
    paddingHorizontal: 16,
    marginVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  errorBox: {
    borderColor: "#fca5a5",
  },
  message: {
    fontSize: 15,
    textAlign: "center",
    color: colors.textMuted,
  },
  errorText: {
    color: colors.danger,
  },
  button: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});

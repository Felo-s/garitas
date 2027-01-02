// Visible action to update the times (US-12, with US-03). Shows a loading
// indicator while updating; the last visible times stay on screen.

import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { spacing, typeScale, usePalette } from "../design/tokens";

export function RefreshButton({ onPress, busy }: { onPress: () => void; busy: boolean }) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel="Actualizar tiempos"
      accessibilityState={{ busy, disabled: busy }}
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.6 : 1 }]}
    >
      {busy ? <ActivityIndicator color={palette.accent} /> : null}
      <Text style={[styles.label, { color: palette.accent }]}>
        {busy ? "Actualizando…" : "Actualizar"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    alignSelf: "center",
    paddingHorizontal: spacing.md,
  },
  label: { fontSize: typeScale.caption, fontWeight: "500" },
});

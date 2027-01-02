// One lane inside a port card. Shows the lane name, and its status as text
// first (minutes, "Cerrada" or "Sin información"), with color only as support.

import { StyleSheet, Text, View } from "react-native";
import { describeLaneAccessibility, describeLaneStatus } from "../domain/wait-times";
import type { Lane } from "../domain/wait-times";
import { radius, spacing, typeScale, usePalette } from "../design/tokens";

export function LaneRow({ portName, lane }: { portName: string; lane: Lane }) {
  const palette = usePalette();
  const label = describeLaneStatus(lane.status);
  const isAlert = lane.status.kind === "closed";
  return (
    <View
      style={[styles.row, { backgroundColor: palette.surface, borderColor: palette.border }]}
      accessible
      accessibilityLabel={describeLaneAccessibility(portName, lane)}
    >
      <Text style={[styles.laneName, { color: palette.text }]}>{lane.name}</Text>
      <View style={styles.value}>
        <Text style={[styles.primary, { color: isAlert ? palette.alert : palette.text }]}>
          {label.primary}
        </Text>
        {label.secondary ? (
          <Text style={[styles.secondary, { color: palette.textSecondary }]}>
            {label.secondary}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 56,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
  },
  laneName: { fontSize: typeScale.body, flexShrink: 1, marginRight: spacing.sm },
  value: { alignItems: "flex-end" },
  primary: { fontSize: typeScale.minutes, fontWeight: "700" },
  secondary: { fontSize: typeScale.caption },
});

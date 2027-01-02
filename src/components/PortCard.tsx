// One card per border crossing: the port name first, then its update time
// and its lanes grouped by category. Presentation only; no network, no math.

import { StyleSheet, Text, View } from "react-native";
import type { Lane, Port } from "../domain/wait-times";
import { LaneRow } from "./LaneRow";
import { radius, spacing, typeScale, usePalette } from "../design/tokens";

export function PortCard({ port }: { port: Port }) {
  const palette = usePalette();
  return (
    <View
      style={[styles.card, { backgroundColor: palette.background, borderColor: palette.border }]}
    >
      <Text style={[styles.portName, { color: palette.text }]} accessibilityRole="header">
        {port.name}
      </Text>
      {port.reportedAt ? (
        <Text style={[styles.updated, { color: palette.textSecondary }]}>
          Hora de CBP: {port.reportedAt}
        </Text>
      ) : null}
      {groupByCategory(port.lanes).map(([category, lanes]) => (
        <View key={category} style={styles.category}>
          <Text style={[styles.categoryName, { color: palette.textSecondary }]}>{category}</Text>
          {lanes.map((lane) => (
            <LaneRow key={`${lane.category}-${lane.name}`} portName={port.name} lane={lane} />
          ))}
        </View>
      ))}
    </View>
  );
}

function groupByCategory(lanes: Lane[]): [string, Lane[]][] {
  const groups = new Map<string, Lane[]>();
  for (const lane of lanes) {
    groups.set(lane.category, [...(groups.get(lane.category) ?? []), lane]);
  }
  return [...groups.entries()];
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  portName: { fontSize: typeScale.portName, fontWeight: "600" },
  updated: { fontSize: typeScale.caption },
  category: { gap: spacing.sm, marginTop: spacing.sm },
  categoryName: { fontSize: typeScale.caption, fontWeight: "500" },
});

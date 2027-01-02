// Screen for US-01 and US-02: wait times per port, with their lanes.
// When the feeds fail, shows a visible notice and the last known CBP update
// time; never shows invented or stale minutes.

import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { describeLaneStatus, lastKnownUpdates } from "../domain/wait-times";
import type { Lane, LastKnownUpdate, Port } from "../domain/wait-times";
import { FeedFailure, loadPorts } from "../services/wait-times/load-ports";
import { getCapture } from "../services/telemetry/sentry";
import { reportFailure } from "../services/telemetry/report-failure";
import type { Failure } from "../services/telemetry/report-failure";

type ScreenState =
  | { kind: "loading" }
  | { kind: "ready"; ports: Port[] }
  | { kind: "unavailable"; lastKnown: LastKnownUpdate[] };

export default function WaitTimesScreen() {
  const [state, setState] = useState<ScreenState>({ kind: "loading" });
  const lastPorts = useRef<Port[] | null>(null);

  useEffect(() => {
    let active = true;
    loadPorts()
      .then((ports) => {
        lastPorts.current = ports;
        if (active) setState({ kind: "ready", ports });
      })
      .catch((error: unknown) => {
        reportFailure(toFailure(error), getCapture());
        const previous = lastPorts.current;
        const lastKnown = previous === null ? [] : lastKnownUpdates(previous);
        if (active) setState({ kind: "unavailable", lastKnown });
      });
    return () => {
      active = false;
    };
  }, []);

  if (state.kind === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (state.kind === "unavailable") {
    return (
      <View style={styles.center}>
        <Text style={styles.notice}>Datos no disponibles</Text>
        {state.lastKnown.map((update) => (
          <Text key={update.portName} style={styles.updated}>
            {update.portName}, última hora de CBP: {update.reportedAt}
          </Text>
        ))}
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {state.ports.map((port) => (
        <View key={port.number} style={styles.port}>
          <Text style={styles.portName}>{port.name}</Text>
          {port.reportedAt ? (
            <Text style={styles.updated}>Hora de CBP: {port.reportedAt}</Text>
          ) : null}
          {groupByCategory(port.lanes).map(([category, lanes]) => (
            <View key={category} style={styles.category}>
              <Text style={styles.categoryName}>{category}</Text>
              {lanes.map((lane) => (
                <LaneRow key={`${lane.category}-${lane.name}`} lane={lane} />
              ))}
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

function LaneRow({ lane }: { lane: Lane }) {
  const label = describeLaneStatus(lane.status);
  const accessibilityLabel = [lane.name, label.primary, label.secondary]
    .filter((part): part is string => part !== undefined)
    .join(", ");
  return (
    <View style={styles.lane} accessible accessibilityLabel={accessibilityLabel}>
      <Text style={styles.laneName}>{lane.name}</Text>
      <View style={styles.laneValue}>
        <Text style={styles.primary}>{label.primary}</Text>
        {label.secondary ? <Text style={styles.secondary}>{label.secondary}</Text> : null}
      </View>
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
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  content: { padding: 16, gap: 24 },
  notice: { fontSize: 18, color: "#B00020" },
  port: { gap: 8 },
  portName: { fontSize: 22, fontWeight: "600", color: "#1A1A1A" },
  updated: { fontSize: 14, color: "#555555" },
  category: { gap: 6, marginTop: 8 },
  categoryName: { fontSize: 16, fontWeight: "500", color: "#333333" },
  lane: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#CCCCCC",
  },
  laneName: { fontSize: 16, color: "#1A1A1A" },
  laneValue: { alignItems: "flex-end" },
  primary: { fontSize: 20, fontWeight: "700", color: "#1A1A1A" },
  secondary: { fontSize: 13, color: "#555555" },
});

function toFailure(error: unknown): Failure {
  if (error instanceof FeedFailure) {
    return { area: error.area, port: error.port, error };
  }
  return { area: "screen", error: error instanceof Error ? error : new Error(String(error)) };
}

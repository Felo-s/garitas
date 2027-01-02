// Screen for US-01, US-02 and US-12: wait times per port, as cards.
// When the feeds fail, shows a visible notice and the last known CBP update
// time; never shows invented or stale minutes. The last visible data stays
// on screen while an update runs.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { formatLocalTime, lastKnownUpdates } from "../domain/wait-times";
import type { LastKnownUpdate, Port } from "../domain/wait-times";
import { FeedFailure, loadPorts } from "../services/wait-times/load-ports";
import { getCapture } from "../services/telemetry/sentry";
import { reportFailure } from "../services/telemetry/report-failure";
import type { Failure } from "../services/telemetry/report-failure";
import { PortCard } from "../components/PortCard";
import { RefreshButton } from "../components/RefreshButton";
import { spacing, typeScale, usePalette } from "../design/tokens";

type ScreenState =
  | { kind: "loading" }
  | { kind: "ready"; ports: Port[] }
  | { kind: "unavailable"; lastKnown: LastKnownUpdate[] };

export default function WaitTimesScreen() {
  const palette = usePalette();
  const [state, setState] = useState<ScreenState>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);
  const lastPorts = useRef<Port[] | null>(null);
  const mounted = useRef(true);

  const refresh = useCallback(() => {
    setBusy(true);
    loadPorts()
      .then((ports) => {
        lastPorts.current = ports;
        if (mounted.current) {
          setState({ kind: "ready", ports });
          setRefreshedAt(new Date());
        }
      })
      .catch((error: unknown) => {
        reportFailure(toFailure(error), getCapture());
        const previous = lastPorts.current;
        const lastKnown = previous === null ? [] : lastKnownUpdates(previous);
        if (mounted.current) setState({ kind: "unavailable", lastKnown });
      })
      .finally(() => {
        if (mounted.current) setBusy(false);
      });
  }, []);

  useEffect(() => {
    mounted.current = true;
    refresh();
    return () => {
      mounted.current = false;
    };
  }, [refresh]);

  if (state.kind === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={palette.accent} />
        <Text style={[styles.updated, { color: palette.textSecondary }]}>Cargando tiempos…</Text>
      </View>
    );
  }

  if (state.kind === "unavailable") {
    return (
      <View style={styles.center}>
        <Text accessibilityRole="alert" style={[styles.notice, { color: palette.alert }]}>
          Datos no disponibles
        </Text>
        {state.lastKnown.map((update) => (
          <Text key={update.portName} style={[styles.updated, { color: palette.textSecondary }]}>
            {update.portName}, última hora de CBP: {update.reportedAt}
          </Text>
        ))}
        <RefreshButton onPress={refresh} busy={busy} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { backgroundColor: palette.background }]}
      refreshControl={
        <RefreshControl refreshing={busy} onRefresh={refresh} tintColor={palette.accent} />
      }
    >
      {refreshedAt ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.updated, styles.center2, { color: palette.textSecondary }]}
        >
          Actualizado en tu dispositivo a las {formatLocalTime(refreshedAt)}
        </Text>
      ) : null}
      {state.ports.map((port) => (
        <PortCard key={port.number} port={port} />
      ))}
      <RefreshButton onPress={refresh} busy={busy} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  content: { padding: spacing.md, gap: spacing.lg },
  notice: { fontSize: typeScale.title, fontWeight: "600" },
  updated: { fontSize: typeScale.caption },
  center2: { textAlign: "center" },
});

function toFailure(error: unknown): Failure {
  if (error instanceof FeedFailure) {
    return { area: error.area, port: error.port, error };
  }
  return { area: "screen", error: error instanceof Error ? error : new Error(String(error)) };
}

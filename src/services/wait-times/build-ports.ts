// Maps the CBP feed to domain Ports with their Lanes (US-01).
// Names are shown in Spanish, following docs/01-dominio.md. SENTRI and Ready
// keep their official program names.

import type { Lane, LaneStatus, Port } from "../../domain/wait-times";
import { parseItems, parseLanes } from "./adapters/rss-cbp";

// Commercial trucks are out of scope for the product: their lanes are not shown.
const OUT_OF_SCOPE_CATEGORIES = new Set(["Commercial Vehicles"]);

const CATEGORY_NAMES = new Map<string, string>([
  ["Passenger Vehicles", "Vehículos"],
  ["Pedestrian", "Peatones"],
]);

const LANE_NAMES = new Map<string, string>([
  ["General Lanes", "General"],
  ["Sentri Lanes", "SENTRI"],
  ["Ready Lanes", "Ready"],
]);

const PORTS_BY_FEED_TITLE = new Map<string, { number: string; name: string }>([
  ["Calexico - East", { number: "250301", name: "Calexico East" }],
  ["Calexico - West", { number: "250302", name: "Calexico West" }],
]);

export function buildPorts(xml: string): Port[] {
  return parseItems(xml).map((item) => {
    const known = PORTS_BY_FEED_TITLE.get(item.title);
    if (known === undefined) {
      throw new Error(`Unknown CBP port in feed: "${item.title}"`);
    }

    const parsed = parseLanes(item.detail).filter(
      (lane) => !OUT_OF_SCOPE_CATEGORIES.has(lane.category),
    );
    const lanes: Lane[] = parsed.map((lane) => ({
      category: CATEGORY_NAMES.get(lane.category) ?? lane.category,
      name: LANE_NAMES.get(lane.name) ?? lane.name,
      status: toDomainStatus(lane.status),
    }));

    const withMinutes = parsed.find((lane) => lane.status.kind === "minutes");
    const reportedAt =
      withMinutes?.status.kind === "minutes" ? withMinutes.status.reportedAt : undefined;

    return { ...known, lanes, reportedAt };
  });
}

function toDomainStatus(status: ReturnType<typeof parseLanes>[number]["status"]): LaneStatus {
  switch (status.kind) {
    case "minutes":
      return { kind: "minutes", minutes: status.minutes, openLanes: status.openLanes };
    case "closed":
      return { kind: "closed" };
    case "pending":
      return { kind: "pending" };
    case "not-applicable":
      return { kind: "no-data" };
  }
}

// Domain model for border crossings (Port), their lanes (Lane) and wait times.
// Pure types and rules: no network, no React, no feed knowledge.

export type LaneStatus =
  | { kind: "minutes"; minutes: number; openLanes: number }
  | { kind: "closed" }
  | { kind: "pending" }
  | { kind: "no-data" };

export interface Lane {
  category: string;
  name: string;
  status: LaneStatus;
}

export interface Port {
  number: string;
  name: string;
  lanes: Lane[];
  // Update time reported by CBP, e.g. "10:00 am PST". Undefined if no lane reports minutes.
  reportedAt?: string;
}

export interface LaneLabel {
  primary: string;
  secondary?: string;
}

export interface LastKnownUpdate {
  portName: string;
  reportedAt: string;
}

// Update times from earlier data, shown when the feeds fail (US-02).
// Only times are kept, never minutes: old minutes would look current.
export function lastKnownUpdates(ports: Port[]): LastKnownUpdate[] {
  return ports.flatMap((port) =>
    port.reportedAt === undefined ? [] : [{ portName: port.name, reportedAt: port.reportedAt }],
  );
}

// How a lane is shown to the person. A closed lane is never shown as minutes,
// and a lane without data is never shown as 0.
export function describeLaneStatus(status: LaneStatus): LaneLabel {
  switch (status.kind) {
    case "minutes":
      return {
        primary: `${status.minutes} min`,
        secondary:
          status.openLanes === 1 ? "1 carril abierto" : `${status.openLanes} carriles abiertos`,
      };
    case "closed":
      return { primary: "Cerrada" };
    case "pending":
      return { primary: "Actualización pendiente" };
    case "no-data":
      return { primary: "Sin información" };
  }
}

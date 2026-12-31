// Domain model for border crossings (Port), their lanes (Lane) and wait times.
// Pure types and rules: no network, no React, no feed knowledge.

export type LaneStatus =
  | { kind: "minutes"; minutes: number; openLanes: number }
  | { kind: "closed" }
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

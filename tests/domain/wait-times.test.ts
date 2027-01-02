// Tests for how a lane status is shown to the person (US-01).

import { describeLaneStatus, lastKnownUpdates } from "../../src/domain/wait-times";
import type { Port } from "../../src/domain/wait-times";

describe("lastKnownUpdates", () => {
  const east: Port = {
    number: "250301",
    name: "Calexico East",
    lanes: [],
    reportedAt: "10:00 am PST",
  };
  const west: Port = { number: "250302", name: "Calexico West", lanes: [] };

  it("keeps the CBP update time of each port that reported one (US-02)", () => {
    expect(lastKnownUpdates([east, west])).toEqual([
      { portName: "Calexico East", reportedAt: "10:00 am PST" },
    ]);
  });

  it("returns nothing when no port has an update time (US-02)", () => {
    expect(lastKnownUpdates([west])).toEqual([]);
  });
});

describe("describeLaneStatus", () => {
  it("shows minutes and open lanes", () => {
    expect(describeLaneStatus({ kind: "minutes", minutes: 45, openLanes: 1 })).toEqual({
      primary: "45 min",
      secondary: "1 carril abierto",
    });
  });

  it("uses the plural for more than one open lane", () => {
    expect(describeLaneStatus({ kind: "minutes", minutes: 10, openLanes: 2 })).toEqual({
      primary: "10 min",
      secondary: "2 carriles abiertos",
    });
  });

  it("shows 0 minutes as 0, not as missing data", () => {
    expect(describeLaneStatus({ kind: "minutes", minutes: 0, openLanes: 1 })).toEqual({
      primary: "0 min",
      secondary: "1 carril abierto",
    });
  });

  it("shows a closed lane as Cerrada", () => {
    expect(describeLaneStatus({ kind: "closed" })).toEqual({ primary: "Cerrada" });
  });

  it("shows a pending lane as Actualización pendiente, never as 0", () => {
    expect(describeLaneStatus({ kind: "pending" })).toEqual({ primary: "Actualización pendiente" });
  });

  it("shows a lane without data as Sin información, never as 0", () => {
    expect(describeLaneStatus({ kind: "no-data" })).toEqual({ primary: "Sin información" });
  });
});

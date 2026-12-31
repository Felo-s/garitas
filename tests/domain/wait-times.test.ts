// Tests for how a lane status is shown to the person (US-01).

import { describeLaneStatus } from "../../src/domain/wait-times";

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

  it("shows a lane without data as Sin información, never as 0", () => {
    expect(describeLaneStatus({ kind: "no-data" })).toEqual({ primary: "Sin información" });
  });
});

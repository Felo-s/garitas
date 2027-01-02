import { describeLaneAccessibility } from "../../src/domain/wait-times";

describe("describeLaneAccessibility (US-12, US-06)", () => {
  it("reads minutes with the port, category and lane name", () => {
    expect(
      describeLaneAccessibility("Calexico East", {
        category: "Peatones",
        name: "General",
        status: { kind: "minutes", minutes: 45, openLanes: 2 },
      }),
    ).toBe("Calexico East, Peatones General: 45 minutos");
  });

  it("reads a reported zero as zero minutes, not as missing data", () => {
    expect(
      describeLaneAccessibility("Calexico West", {
        category: "Vehículos",
        name: "SENTRI",
        status: { kind: "minutes", minutes: 0, openLanes: 1 },
      }),
    ).toBe("Calexico West, Vehículos SENTRI: 0 minutos");
  });

  it("says closed and no data in words, never as a number", () => {
    expect(
      describeLaneAccessibility("Calexico East", {
        category: "Vehículos",
        name: "General",
        status: { kind: "closed" },
      }),
    ).toBe("Calexico East, Vehículos General: cerrada");
    expect(
      describeLaneAccessibility("Calexico East", {
        category: "Vehículos",
        name: "Ready",
        status: { kind: "no-data" },
      }),
    ).toBe("Calexico East, Vehículos Ready: sin información");
  });
});

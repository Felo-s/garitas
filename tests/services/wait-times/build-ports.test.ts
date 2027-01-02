// Tests for mapping the CBP feed to Ports with their Lanes (US-01).
// Uses real feed samples in tests/fixtures.

import { readFileSync } from "fs";
import { buildPorts } from "../../../src/services/wait-times/build-ports";

const openLanesFeed = readFileSync("tests/fixtures/calexico-east-open-lanes.xml", "utf-8");
const allClosedFeed = readFileSync("tests/fixtures/calexico-east-all-closed.xml", "utf-8");

function feedWithDetail(title: string, detail: string): string {
  return `<rss><channel><item><title>${title}</title><description>${detail}</description></item></channel></rss>`;
}

describe("buildPorts with the open-lanes sample", () => {
  const [port] = buildPorts(openLanesFeed);

  it("maps the feed title to the port number and name", () => {
    expect(port).toMatchObject({ number: "250301", name: "Calexico East" });
  });

  it("keeps the report time that CBP sends", () => {
    expect(port.reportedAt).toBe("10:00 am PST");
  });

  it("returns the vehicle and pedestrian lanes, with names in Spanish", () => {
    expect(port.lanes).toHaveLength(5);
    expect(port.lanes[0]).toEqual({
      category: "Vehículos",
      name: "General",
      status: { kind: "minutes", minutes: 45, openLanes: 1 },
    });
  });

  it("uses SENTRI and Ready as lane names", () => {
    const names = port.lanes.map((lane) => `${lane.category}/${lane.name}`);
    expect(names).toContain("Vehículos/SENTRI");
    expect(names).toContain("Vehículos/Ready");
    expect(names).toContain("Peatones/Ready");
    expect(names).toContain("Peatones/General");
  });

  it("leaves out commercial trucks, which are out of scope", () => {
    expect(port.lanes.some((lane) => lane.category === "Commercial Vehicles")).toBe(false);
  });

  it("shows a lane without data as no-data, not as zero minutes", () => {
    const readyPedestrian = port.lanes.find(
      (lane) => lane.category === "Peatones" && lane.name === "Ready",
    );
    expect(readyPedestrian?.status).toEqual({ kind: "no-data" });
  });
});

describe("buildPorts with the all-closed sample", () => {
  it("keeps closed lanes as closed, not as minutes", () => {
    const [port] = buildPorts(allClosedFeed);
    const sentri = port.lanes.find((lane) => lane.name === "SENTRI");
    expect(sentri?.status).toEqual({ kind: "closed" });
  });

  it("has no report time when no lane reports minutes", () => {
    const [port] = buildPorts(allClosedFeed);
    expect(port.reportedAt).toBeUndefined();
  });
});

describe("buildPorts edge cases", () => {
  it("keeps 0 minutes as 0, not as no-data", () => {
    const xml = feedWithDetail(
      "Calexico - West",
      "<h4><b>Pedestrian</b></h4>General Lanes: At 10:00 am PST 0 min delay 1 lane(s) open",
    );
    const [port] = buildPorts(xml);
    expect(port.lanes[0].status).toEqual({ kind: "minutes", minutes: 0, openLanes: 1 });
  });

  it("maps Calexico - West to its own port number", () => {
    const xml = feedWithDetail("Calexico - West", "Pedestrian\nGeneral Lanes: N/A");
    const [port] = buildPorts(xml);
    expect(port).toMatchObject({ number: "250302", name: "Calexico West" });
  });

  it("fails visibly when the feed has a port it does not know", () => {
    const xml = feedWithDetail("Otay Mesa", "Pedestrian\nGeneral Lanes: N/A");
    expect(() => buildPorts(xml)).toThrow("Unknown CBP port");
  });

  it("passes through a broken feed format error from the adapter", () => {
    expect(() => buildPorts("<rss></rss>")).toThrow("Unexpected CBP RSS feed format");
  });
});

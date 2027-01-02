// Tests for the CBP RSS adapter (TR-01).
// Uses real feed samples in tests/fixtures.

import { readFileSync } from "fs";
import {
  cleanXml,
  parseItems,
  parseLanes,
  stripHtml,
} from "../../../src/services/wait-times/adapters/rss-cbp";

const allClosedFeed = readFileSync("tests/fixtures/calexico-east-all-closed.xml", "utf-8");
const openLanesFeed = readFileSync("tests/fixtures/calexico-east-open-lanes.xml", "utf-8");

describe("cleanXml", () => {
  it("fixes the stray backslash before </channel>", () => {
    expect(cleanXml("<rss><channel><item></item><\\channel></rss>")).toBe(
      "<rss><channel><item></item></channel></rss>",
    );
  });

  it("fixes the <\\/channel> variant too", () => {
    expect(cleanXml("<rss><channel><\\/channel></rss>")).toBe("<rss><channel></channel></rss>");
  });

  it("leaves well-formed XML unchanged", () => {
    const input = "<rss><channel></channel></rss>";
    expect(cleanXml(input)).toBe(input);
  });
});

describe("stripHtml", () => {
  it("turns <br> into a line break", () => {
    expect(stripHtml("Pedestrian<br/>SENTRI")).toBe("Pedestrian\nSENTRI");
  });

  it("removes tags and decodes HTML entities", () => {
    expect(stripHtml("<b>Vehículos</b> &amp; más")).toBe("Vehículos & más");
  });

  it("treats h4 headings as separate lines", () => {
    expect(stripHtml("<h4><b>Pedestrian</b></h4>Maximum Lanes: 4")).toBe(
      "Pedestrian\nMaximum Lanes: 4",
    );
  });

  it("collapses repeated spaces and drops empty lines", () => {
    expect(stripHtml("one    two<br/> <br/>three")).toBe("one two\nthree");
  });

  it("returns an empty string when there is no text", () => {
    expect(stripHtml("")).toBe("");
  });
});

describe("parseItems with the all-closed sample", () => {
  const items = parseItems(allClosedFeed);

  it("returns one item per garita", () => {
    expect(items).toHaveLength(1);
  });

  it("keeps the title exactly as the feed sends it", () => {
    expect(items[0].title).toBe("Calexico - East");
  });

  it("puts each vehicle type on its own line", () => {
    expect(items[0].detail).toContain("Passenger Vehicles");
    expect(items[0].detail).toContain("Sentri Lanes: Lanes Closed");
    expect(items[0].detail).toContain("Pedestrian");
  });

  it("leaves no HTML tags in the detail", () => {
    expect(items[0].detail).not.toMatch(/[<>]/);
  });
});

describe("parseItems edge cases", () => {
  it("an item without description returns an empty detail, without failing", () => {
    const xml = "<rss><channel><item><title>Calexico West</title></item></channel></rss>";
    expect(parseItems(xml)).toEqual([{ title: "Calexico West", detail: "" }]);
  });

  it("a feed with no items returns an empty list", () => {
    expect(parseItems("<rss><channel></channel></rss>")).toEqual([]);
  });

  it("fails visibly when an item is not closed", () => {
    expect(() => parseItems("<rss><channel><item><title>X</title>")).toThrow(
      "Unexpected CBP RSS feed format",
    );
  });

  it("fails visibly when the channel is missing", () => {
    expect(() => parseItems("<rss></rss>")).toThrow("Unexpected CBP RSS feed format");
  });

  it("fails when an item has no title", () => {
    expect(() => parseItems("<rss><channel><item></item></channel></rss>")).toThrow("has no title");
  });
});

describe("parseLanes with the open-lanes sample", () => {
  const lanes = parseLanes(parseItems(openLanesFeed)[0].detail);

  it("returns the 7 lanes in the feed, without Hours, Date or Maximum Lanes", () => {
    expect(lanes).toHaveLength(7);
  });

  it("assigns each lane to its category", () => {
    expect(lanes[0]).toMatchObject({ category: "Commercial Vehicles", name: "General Lanes" });
    expect(lanes[3]).toMatchObject({ category: "Passenger Vehicles", name: "Sentri Lanes" });
    expect(lanes[6]).toMatchObject({ category: "Pedestrian", name: "Ready Lanes" });
  });

  it("reads minutes, open lanes and the report time", () => {
    expect(lanes[3].status).toEqual({
      kind: "minutes",
      minutes: 10,
      openLanes: 2,
      reportedAt: "10:00 am PST",
    });
  });

  it("reads 45 minutes correctly, not as 5", () => {
    const general = lanes.find(
      (lane) => lane.category === "Passenger Vehicles" && lane.name === "General Lanes",
    );
    expect(general?.status).toMatchObject({ kind: "minutes", minutes: 45 });
  });

  it("reads Update Pending as pending, not as zero minutes", () => {
    const lanes = parseLanes("Pedestrian\nGeneral Lanes: Update Pending");
    expect(lanes[0].status).toEqual({ kind: "pending" });
  });

  it("reads N/A as not applicable, not as zero minutes", () => {
    expect(lanes[6].status).toEqual({ kind: "not-applicable" });
  });
});

describe("parseLanes with closed lanes and error cases", () => {
  it("Lanes Closed is closed, not zero minutes", () => {
    const lanes = parseLanes("Passenger Vehicles\nGeneral Lanes: Lanes Closed");
    expect(lanes[0].status).toEqual({ kind: "closed" });
  });

  it("0 min delay is a valid zero-minute value", () => {
    const lanes = parseLanes(
      "Pedestrian\nGeneral Lanes: At 10:00 am PST 0 min delay 1 lane(s) open",
    );
    expect(lanes[0].status).toMatchObject({ kind: "minutes", minutes: 0 });
  });

  it("reads the Midnight and Noon times the feed uses", () => {
    const lanes = parseLanes(
      "Passenger Vehicles\nGeneral Lanes: At Midnight PST 45 min delay 2 lane(s) open\nSENTRI: At Noon PST 10 min delay 1 lane(s) open",
    );
    expect(lanes[0].status).toEqual({
      kind: "minutes",
      reportedAt: "Medianoche PST",
      minutes: 45,
      openLanes: 2,
    });
    expect(lanes[1].status).toMatchObject({
      kind: "minutes",
      reportedAt: "Mediodía PST",
      minutes: 10,
    });
  });

  it("an unknown status fails visibly", () => {
    expect(() => parseLanes("Pedestrian\nGeneral Lanes: out of service")).toThrow(
      "Unrecognized lane status",
    );
  });
});

// Tests for loading both Calexico ports from CBP (US-01).

import { readFileSync } from "fs";
import { FEED_URLS, FeedFailure, loadPorts } from "../../../src/services/wait-times/load-ports";

const eastFeed = readFileSync("tests/fixtures/calexico-east-open-lanes.xml", "utf-8");
const westFeed = eastFeed.replace("Calexico - East", "Calexico - West");

function feeds(east: string | Error, west: string | Error): Map<string, string | Error> {
  const responses = new Map<string, string | Error>();
  responses.set(FEED_URLS[0], east);
  responses.set(FEED_URLS[1], west);
  return responses;
}

function fakeFetch(responses: Map<string, string | Error>): typeof fetch {
  return (async (url: string) => {
    const response = responses.get(url);
    if (response instanceof Error) {
      throw response;
    }
    return new Response(response, { status: 200 });
  }) as typeof fetch;
}

describe("loadPorts", () => {
  it("loads both Calexico ports from their CBP feeds", async () => {
    const ports = await loadPorts(
      fakeFetch(
        new Map([
          [FEED_URLS[0], eastFeed],
          [FEED_URLS[1], westFeed],
        ]),
      ),
    );
    expect(ports.map((port) => port.name)).toEqual(["Calexico East", "Calexico West"]);
  });

  it("fails visibly when one feed is down, without showing partial data", async () => {
    await expect(loadPorts(fakeFetch(feeds(eastFeed, new Error("offline"))))).rejects.toThrow(
      "offline",
    );
  });

  it("fails visibly when a feed answers with an HTTP error", async () => {
    const badStatus = (async () => new Response("nope", { status: 503 })) as typeof fetch;
    await expect(loadPorts(badStatus)).rejects.toThrow("HTTP 503");
  });
});

describe("loadPorts failures for reporting (TR-03)", () => {
  it("tags an HTTP failure as a feed failure of the port that failed", async () => {
    const badEast = (async (url: string) =>
      url === FEED_URLS[0]
        ? new Response("nope", { status: 503 })
        : new Response(westFeed, { status: 200 })) as typeof fetch;
    const error = await loadPorts(badEast).catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(FeedFailure);
    expect(error).toMatchObject({ area: "feed", port: "Calexico East" });
  });

  it("tags an unrecognized feed format as a parser failure of the port", async () => {
    const brokenWest = "<html>not a feed</html>";
    const error = await loadPorts(
      fakeFetch(
        new Map([
          [FEED_URLS[0], eastFeed],
          [FEED_URLS[1], brokenWest],
        ]),
      ),
    ).catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(FeedFailure);
    expect(error).toMatchObject({ area: "parser", port: "Calexico West" });
  });
});

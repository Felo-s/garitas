// Loads the Calexico ports from the CBP RSS feeds (US-01).
// Either both ports load or the call fails: no partial data is shown.
// Failures carry the area (feed or parser) and the port name, for reporting (TR-03).

import type { Port } from "../../domain/wait-times";
import { buildPorts } from "./build-ports";

type FailureArea = "feed" | "parser";

export class FeedFailure extends Error {
  readonly area: FailureArea;
  readonly port: string;

  constructor(area: FailureArea, port: string, message: string) {
    super(message);
    this.name = "FeedFailure";
    this.area = area;
    this.port = port;
  }
}

const FEEDS = [
  { url: "https://bwt.cbp.gov/api/bwtrss/rssbyportnum/HTML/ALL/250301", port: "Calexico East" },
  { url: "https://bwt.cbp.gov/api/bwtrss/rssbyportnum/HTML/ALL/250302", port: "Calexico West" },
] as const;

export const FEED_URLS = FEEDS.map((feed) => feed.url) as [string, string];

export async function loadPorts(fetchFn: typeof fetch = fetch): Promise<Port[]> {
  const results = await Promise.all(
    FEEDS.map(async (feed) => {
      const xml = await fetchOk(fetchFn, feed.url, feed.port);
      try {
        return buildPorts(xml);
      } catch (error) {
        throw new FeedFailure("parser", feed.port, errorMessage(error));
      }
    }),
  );
  return results.flat();
}

async function fetchOk(fetchFn: typeof fetch, url: string, port: string): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url);
  } catch (error) {
    throw new FeedFailure("feed", port, errorMessage(error));
  }
  if (!response.ok) {
    throw new FeedFailure("feed", port, `CBP feed answered HTTP ${response.status}`);
  }
  return response.text();
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

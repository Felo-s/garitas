// Loads the Calexico ports from the CBP RSS feeds (US-01).
// Either both ports load or the call fails: no partial data is shown.

import type { Port } from "../../domain/wait-times";
import { buildPorts } from "./build-ports";

export const FEED_URLS = [
  "https://bwt.cbp.gov/api/bwtrss/rssbyportnum/HTML/ALL/250301",
  "https://bwt.cbp.gov/api/bwtrss/rssbyportnum/HTML/ALL/250302",
] as const;

export async function loadPorts(fetchFn: typeof fetch = fetch): Promise<Port[]> {
  const responses = await Promise.all(FEED_URLS.map((url) => fetchOk(fetchFn, url)));
  return responses.flatMap((xml) => buildPorts(xml));
}

async function fetchOk(fetchFn: typeof fetch, url: string): Promise<string> {
  const response = await fetchFn(url);
  if (!response.ok) {
    throw new Error(`CBP feed answered HTTP ${response.status}`);
  }
  return response.text();
}

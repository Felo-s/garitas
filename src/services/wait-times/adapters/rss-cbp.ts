// CBP RSS adapter (TR-01). Converts the CBP feed XML into plain items and lanes.

export interface FeedItem {
  title: string;
  detail: string;
}

export type LaneStatus =
  | { kind: "minutes"; minutes: number; openLanes: number; reportedAt: string }
  | { kind: "closed" }
  | { kind: "pending" }
  | { kind: "not-applicable" };

export interface ParsedLane {
  category: string;
  name: string;
  status: LaneStatus;
}

const ENTITIES = new Map<string, string>([
  ["&lt;", "<"],
  ["&gt;", ">"],
  ["&quot;", '"'],
  ["&#39;", "'"],
  ["&apos;", "'"],
  ["&nbsp;", " "],
]);

// Keys in the detail text that are not lanes.
const NON_LANE_KEYS = new Set(["Hours", "Date", "Maximum Lanes"]);

function decodeEntities(text: string): string {
  return text
    .replace(/&(lt|gt|quot|#39|apos|nbsp);/g, (entity) => ENTITIES.get(entity) ?? entity)
    .replace(/&amp;/g, "&");
}

// The feed sometimes has a stray backslash instead of "/" in </channel>.
export function cleanXml(xml: string): string {
  return xml.replace(/<\\\/?channel>/g, "</channel>");
}

// Converts the HTML of a description into plain text, one line per row.
export function stripHtml(text: string): string {
  const withBreaks = text.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?h\d[^>]*>/gi, "\n");
  const withoutTags = withBreaks.replace(/<[^>]+>/g, " ");
  return decodeEntities(withoutTags)
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter((line) => line.length > 0)
    .join("\n");
}

// Returns one item per <item>. Throws if the XML structure does not match.
export function parseItems(xml: string): FeedItem[] {
  const cleaned = cleanXml(xml);
  const openings = (cleaned.match(/<item>/g) ?? []).length;
  const closings = (cleaned.match(/<\/item>/g) ?? []).length;
  if (!cleaned.includes("<channel>") || openings !== closings) {
    throw new Error("Unexpected CBP RSS feed format");
  }

  const items: FeedItem[] = [];
  for (const match of cleaned.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const block = match[1];
    const title = block.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    if (title === undefined) {
      throw new Error("CBP feed item has no title");
    }
    const description = block.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? "";
    items.push({
      title: decodeEntities(title).trim(),
      detail: stripHtml(description),
    });
  }
  return items;
}

// Converts the detail text (output of stripHtml) into lanes with their status.
// Lines without ":" are category headings (Passenger Vehicles, etc.).
export function parseLanes(detail: string): ParsedLane[] {
  const lanes: ParsedLane[] = [];
  let category = "";
  for (const line of detail.split("\n")) {
    const separator = line.indexOf(":");
    if (separator === -1) {
      category = line;
      continue;
    }
    const key = line.slice(0, separator).trim();
    if (NON_LANE_KEYS.has(key)) {
      continue;
    }
    lanes.push({
      category,
      name: key,
      status: readStatus(line.slice(separator + 1).trim()),
    });
  }
  return lanes;
}

// CBP writes "Midnight" and "Noon" in English; the app shows them in Spanish.
function translateTime(text: string): string {
  return text.replace("Midnight", "Medianoche").replace("Noon", "Mediodía");
}

function readStatus(value: string): LaneStatus {
  // CBP writes "Midnight" and "Noon" instead of a clock time at those hours.
  const withMinutes = value.match(
    /At ((?:\d{1,2}:\d{2} [ap]m|Midnight|Noon) [A-Z]{2,4}) (\d+) min delay (\d+) lane\(s\) open/,
  );
  if (withMinutes) {
    return {
      kind: "minutes",
      reportedAt: translateTime(withMinutes[1]),
      minutes: Number(withMinutes[2]),
      openLanes: Number(withMinutes[3]),
    };
  }
  if (/^Lanes Closed$/.test(value)) {
    return { kind: "closed" };
  }
  // CBP has not published this lane's wait yet.
  if (/^Update Pending$/.test(value)) {
    return { kind: "pending" };
  }
  if (/^N\/A$/.test(value)) {
    return { kind: "not-applicable" };
  }
  throw new Error(`Unrecognized lane status: "${value}"`);
}

// Tests for reporting failures without personal data (TR-03).

import { reportFailure } from "../../../src/services/telemetry/report-failure";

describe("reportFailure", () => {
  it("sends the area and the port as tags", () => {
    const sent: { error: Error; tags: Record<string, string> }[] = [];
    reportFailure({ area: "feed", port: "250301", error: new Error("HTTP 503") }, (error, tags) =>
      sent.push({ error, tags }),
    );
    expect(sent).toHaveLength(1);
    expect(sent[0].tags).toEqual({ area: "feed", port: "250301" });
    expect(sent[0].error.message).toBe("HTTP 503");
  });

  it("does nothing when Sentry is not configured", () => {
    expect(() =>
      reportFailure({ area: "parser", error: new Error("bad format") }, undefined),
    ).not.toThrow();
  });

  it("cuts very long messages to 200 characters", () => {
    let sentMessage = "";
    reportFailure({ area: "parser", error: new Error("x".repeat(500)) }, (error) => {
      sentMessage = error.message;
    });
    expect(sentMessage).toHaveLength(200);
  });

  it("leaves out the port tag when the failure is not about a port", () => {
    let sentTags: Record<string, string> = {};
    reportFailure({ area: "screen", error: new Error("render") }, (_error, tags) => {
      sentTags = tags;
    });
    expect(sentTags).toEqual({ area: "screen" });
  });
});

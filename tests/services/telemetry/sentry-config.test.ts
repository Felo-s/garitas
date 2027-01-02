// Tests for reading the Sentry key from configuration (TR-03).

import { resolveSentryDsn } from "../../../src/services/telemetry/sentry-config";

describe("resolveSentryDsn", () => {
  it("returns the key from the environment variable", () => {
    expect(
      resolveSentryDsn({ EXPO_PUBLIC_SENTRY_DSN: "https://public@o0.ingest.sentry.io/1" }),
    ).toBe("https://public@o0.ingest.sentry.io/1");
  });

  it("returns undefined when the variable is missing", () => {
    expect(resolveSentryDsn({})).toBeUndefined();
  });

  it("returns undefined when the variable is empty or only spaces", () => {
    expect(resolveSentryDsn({ EXPO_PUBLIC_SENTRY_DSN: "   " })).toBeUndefined();
    expect(resolveSentryDsn({ EXPO_PUBLIC_SENTRY_DSN: "" })).toBeUndefined();
  });

  it("trims spaces around the key", () => {
    expect(
      resolveSentryDsn({ EXPO_PUBLIC_SENTRY_DSN: "  https://public@o0.ingest.sentry.io/1 " }),
    ).toBe("https://public@o0.ingest.sentry.io/1");
  });
});

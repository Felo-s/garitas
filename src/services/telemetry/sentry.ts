// Sentry setup for failure reports (TR-03). No usage data and no personal data.
// Without a key, nothing is initialized and getCapture() returns undefined.

import * as Sentry from "@sentry/react-native";
import type { CaptureFn } from "./report-failure";
import { resolveSentryDsn } from "./sentry-config";

let capture: CaptureFn | undefined;

export function setupSentry(): void {
  const dsn = resolveSentryDsn({ EXPO_PUBLIC_SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN });
  if (dsn === undefined) {
    return;
  }
  Sentry.init({
    dsn,
    sendDefaultPii: false,
    tracesSampleRate: 0,
  });
  capture = (error, tags) => {
    Sentry.captureException(error, { tags });
  };
}

export function getCapture(): CaptureFn | undefined {
  return capture;
}

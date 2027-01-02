// Reports failures without personal data (TR-03).
// The capture function is injected so the rule can be tested without Sentry.

export type FailureArea = "feed" | "parser" | "screen";

export interface Failure {
  area: FailureArea;
  port?: string;
  error: Error;
}

export type CaptureFn = (error: Error, tags: Record<string, string>) => void;

const MAX_MESSAGE_LENGTH = 200;

export function reportFailure(failure: Failure, capture: CaptureFn | undefined): void {
  if (capture === undefined) {
    return;
  }
  const tags: Record<string, string> = { area: failure.area };
  if (failure.port !== undefined) {
    tags.port = failure.port;
  }
  const message = failure.error.message.slice(0, MAX_MESSAGE_LENGTH);
  capture(new Error(message), tags);
}

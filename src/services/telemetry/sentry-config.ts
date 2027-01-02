// Reads the Sentry key from configuration (TR-03).
// Without a key the app runs normally and reports nothing.

export function resolveSentryDsn(env: Record<string, string | undefined>): string | undefined {
  const value = env.EXPO_PUBLIC_SENTRY_DSN?.trim();
  return value ? value : undefined;
}

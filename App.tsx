import { StatusBar } from "expo-status-bar";
import { SafeAreaView, StyleSheet } from "react-native";
import WaitTimesScreen from "./src/screens/WaitTimesScreen";
import { setupSentry } from "./src/services/telemetry/sentry";
import * as Sentry from "@sentry/react-native";

Sentry.init({
  dsn: "https://5e68144ad229cff6d3574572b363a7b4@o4512706424930304.ingest.us.sentry.io/4512706431090688",

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1.0,

  // Profiles a share of sampled traces. Adjust this value in production.
  profilesSampleRate: 1.0,

  // Enable Logs
  enableLogs: true,

  // Define how likely Replay events are sampled.
  // This sets the sample rate to be 10%. You may want this to be 100% while
  // in development and sample at a lower rate in production
  replaysSessionSampleRate: 0.1,

  // Define how likely Replay events are sampled when an error occurs.
  replaysOnErrorSampleRate: 1,
  integrations: [Sentry.mobileReplayIntegration(), Sentry.feedbackIntegration()],

  // uncomment the line below to enable Spotlight (https://cli.sentry.dev/commands/local/)
  // spotlight: __DEV__,
});

setupSentry();

export default Sentry.wrap(function App() {
  return (
    <SafeAreaView style={styles.container}>
      <WaitTimesScreen />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
});

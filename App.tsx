import { StatusBar } from "expo-status-bar";
import { SafeAreaView, StyleSheet } from "react-native";
import WaitTimesScreen from "./src/screens/WaitTimesScreen";
import { setupSentry } from "./src/services/telemetry/sentry";

setupSentry();

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <WaitTimesScreen />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
});

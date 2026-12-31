import { StatusBar } from "expo-status-bar";
import { SafeAreaView, StyleSheet } from "react-native";
import WaitTimesScreen from "./src/screens/WaitTimesScreen";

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

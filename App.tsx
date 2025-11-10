import { Accelerometer } from "expo-sensors";
import LottieView from "lottie-react-native";
import { useState, useEffect, useRef } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CALORIES_PER_STEP = 0.005;

export default function App() {
  const [steps, setSteps] = useState(0);
  const [isCounting, setIsCounting] = useState(false);
  const [lastY, setLastY] = useState<number | null>(null);
  const [lastTimeStamp, setLastTimeStamp] = useState(0);

  const lastYRef = useRef(0);
  const lastTimeRef = useRef(0);
  const isCountingRef = useRef(false);

  const animationRefRunning = useRef(null);
  const animationRefSitting = useRef(null);

  useEffect(() => {
    let subscription: any;

    const setup = async () => {
      const available = await Accelerometer.isAvailableAsync();
      if (!available) {
        console.warn("Unable to connect to Accelerometer on this device.");
        return;
      }

      subscription = Accelerometer.addListener((accelerometerData) => {
        const { y } = accelerometerData;
        const threshold = 0.1;
        const timestamp = Date.now();

        if (!lastYRef.current) {
          lastYRef.current = y;
        } else if (
          Math.abs(y - lastYRef.current) > threshold &&
          !isCountingRef.current &&
          timestamp - lastTimeRef.current > 800
        ) {
          // set refs and state (state used only for UI)
          isCountingRef.current = true;
          setIsCounting(true);

          lastYRef.current = y;
          setLastY(y);

          lastTimeRef.current = timestamp;
          setLastTimeStamp(timestamp);

          // safer increment
          setSteps((prev) => prev + 1);

          setTimeout(() => {
            isCountingRef.current = false;
            setIsCounting(false);
          }, 1200);
        }
      });
    };

    setup();

    // Return cleanup synchronously from useEffect
    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  const clearSteps = () => {
    setSteps(0);
  };

  const estimatedCaloriesBurned = steps * CALORIES_PER_STEP;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Step Tracker</Text>
      <View style={styles.infoContainer}>
        <View style={styles.stepsContainer}>
          <Text style={styles.stepsText}>{steps}</Text>
          <Text style={styles.stepsLabel}>Steps</Text>
        </View>

        <View style={styles.caloriesContainer}>
          <Text style={styles.caloriesLabel}>Estimated Caolories Burned:</Text>
          <Text style={styles.caloriesText}>
            {estimatedCaloriesBurned.toFixed(2)} calories
          </Text>
        </View>

        <View style={styles.animationContainer}>
          {isCounting ? (
            <LottieView
              autoPlay
              ref={animationRefRunning}
              style={styles.animation}
              source={require("./assets/man walking.json")}
            />
          ) : (
            <LottieView
              autoPlay
              ref={animationRefSitting}
              style={styles.animation}
              source={require("./assets/Person Sitting Holding Smartphone.json")}
            />
          )}
        </View>
      </View>

      <TouchableOpacity style={styles.resetButton} onPress={clearSteps}>
        <Text style={styles.buttonLabel}>Clear Steps</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 36,
    marginBottom: 5,
    fontWeight: "bold",
    color: "#333",
  },
  infoContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  stepsContainer: {
    flexDirection: "row",
    alignItems: "center",
    margin: 20,
  },
  stepsText: {
    fontSize: 36,
    color: "#3498db",
    fontWeight: "bold",
    marginRight: 8,
  },
  stepsLabel: {
    fontSize: 24,
    color: "#555",
  },
  caloriesContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  caloriesLabel: {
    fontSize: 20,
    color: "$555",
    marginRight: 6,
  },
  caloriesText: {
    fontSize: 18,
    color: "#e74c3c",
    fontWeight: "bold",
  },
  animationContainer: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e0e0e0",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    elevation: 5,
  },
  animation: {
    width: 300,
    height: 300,
    backgroundColor: "transparent",
  },
  resetButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: "#3498db",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    marginTop: 8,
  },
  buttonLabel: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});

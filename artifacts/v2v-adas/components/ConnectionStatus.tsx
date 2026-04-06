import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useTelemetry } from "@/lib/providers/TelemetryProvider";

export function ConnectionStatus() {
  const colors = useColors();
  const { connected } = useTelemetry();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (connected) {
      pulse.value = withRepeat(
        withTiming(0.3, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      );
    } else {
      pulse.value = withTiming(1);
    }
  }, [connected]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: connected ? 1 : pulse.value,
  }));

  const dotColor = connected ? colors.alertGreen : colors.alertRed;
  const label = connected ? "LIVE" : "OFFLINE";

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.dot, dotStyle, { backgroundColor: dotColor }]}
      />
      <Text
        style={[
          styles.label,
          { color: dotColor, fontFamily: "Inter_600SemiBold" },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    fontSize: 11,
    letterSpacing: 1,
  },
});

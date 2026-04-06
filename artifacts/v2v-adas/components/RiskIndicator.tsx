import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  interpolateColor,
  Easing,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { RiskLevel } from "@/lib/models/telemetry";

interface RiskIndicatorProps {
  level: RiskLevel;
  score: number;
  details: string;
}

const RISK_CONFIG = {
  LOW: { label: "LOW RISK", icon: "shield-check" as const, pulse: false },
  MEDIUM: {
    label: "MEDIUM RISK",
    icon: "shield-alert" as const,
    pulse: false,
  },
  HIGH: { label: "HIGH RISK", icon: "shield-off" as const, pulse: true },
  CRITICAL: {
    label: "CRITICAL",
    icon: "alert-octagon" as const,
    pulse: true,
  },
};

export function RiskIndicator({ level, score, details }: RiskIndicatorProps) {
  const colors = useColors();
  const pulse = useSharedValue(1);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.6);

  const riskColor =
    level === "LOW"
      ? colors.alertGreen
      : level === "MEDIUM"
        ? colors.alertYellow
        : level === "HIGH"
          ? colors.alertRed
          : colors.alertRed;

  const config = RISK_CONFIG[level];

  useEffect(() => {
    if (config.pulse) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 400, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 400, easing: Easing.inOut(Easing.quad) })
        ),
        -1
      );
      ringScale.value = withRepeat(
        withSequence(
          withTiming(1.4, { duration: 800, easing: Easing.out(Easing.quad) }),
          withTiming(1, { duration: 0 })
        ),
        -1
      );
      ringOpacity.value = withRepeat(
        withSequence(
          withTiming(0, { duration: 800, easing: Easing.out(Easing.quad) }),
          withTiming(0.6, { duration: 0 })
        ),
        -1
      );
    } else {
      pulse.value = withTiming(1);
      ringScale.value = withTiming(1);
      ringOpacity.value = withTiming(0);
    }
  }, [level]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const fillFraction = score / 100;

  return (
    <View style={styles.container}>
      <View style={styles.indicatorGroup}>
        <Animated.View
          style={[
            styles.pulseRing,
            ringStyle,
            {
              borderColor: riskColor,
              width: 100,
              height: 100,
              borderRadius: 50,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.circle,
            pulseStyle,
            {
              backgroundColor: riskColor + "20",
              borderColor: riskColor,
            },
          ]}
        >
          <MaterialCommunityIcons
            name={config.icon}
            size={32}
            color={riskColor}
          />
          <Text
            style={[
              styles.scoreText,
              { color: riskColor, fontFamily: "Inter_700Bold" },
            ]}
          >
            {Math.round(score)}
          </Text>
        </Animated.View>
      </View>

      <View style={styles.infoColumn}>
        <Text
          style={[
            styles.levelLabel,
            { color: riskColor, fontFamily: "Inter_700Bold" },
          ]}
        >
          {config.label}
        </Text>
        <Text
          style={[
            styles.details,
            { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
          ]}
          numberOfLines={2}
        >
          {details}
        </Text>

        <View
          style={[styles.progressBar, { backgroundColor: colors.muted }]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${score}%` as any,
                backgroundColor: riskColor,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  indicatorGroup: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  pulseRing: {
    position: "absolute",
    borderWidth: 2,
  },
  circle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  scoreText: {
    fontSize: 14,
    lineHeight: 16,
  },
  infoColumn: {
    flex: 1,
    gap: 4,
  },
  levelLabel: {
    fontSize: 16,
    letterSpacing: 1,
  },
  details: {
    fontSize: 12,
    lineHeight: 16,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 4,
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
  },
});

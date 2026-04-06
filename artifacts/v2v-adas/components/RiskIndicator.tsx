import React, { useEffect } from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";
import { BlurView } from "expo-blur";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { RiskLevel } from "@/lib/models/telemetry";

interface RiskIndicatorProps {
  level: RiskLevel;
  score: number;
  details: string;
}

const RISK_CONFIG = {
  LOW: { label: "SYSTEM NOMINAL", icon: "shield-check" as const, pulse: false },
  MEDIUM: { label: "MEDIUM RISK", icon: "shield-alert" as const, pulse: false },
  HIGH: { label: "HIGH RISK", icon: "shield-off" as const, pulse: true },
  CRITICAL: { label: "CRITICAL ALERT", icon: "alert-octagon" as const, pulse: true },
};

export function RiskIndicator({ level, score, details }: RiskIndicatorProps) {
  const colors = useColors();
  const iconScale = useSharedValue(1);
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);
  const ring3 = useSharedValue(0);

  const riskColor =
    level === "LOW"
      ? colors.alertGreen
      : level === "MEDIUM"
        ? colors.alertYellow
        : colors.alertRed;

  const config = RISK_CONFIG[level];

  useEffect(() => {
    cancelAnimation(iconScale);
    cancelAnimation(ring1);
    cancelAnimation(ring2);
    cancelAnimation(ring3);

    if (config.pulse) {
      iconScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 400, easing: Easing.out(Easing.quad) }),
          withTiming(1, { duration: 400, easing: Easing.in(Easing.quad) })
        ),
        -1
      );

      const pulseRing = (sv: Animated.SharedValue<number>, delay: number) => {
        setTimeout(() => {
          sv.value = withRepeat(
            withSequence(
              withTiming(1, { duration: 1200, easing: Easing.out(Easing.quad) }),
              withTiming(0, { duration: 0 })
            ),
            -1
          );
        }, delay);
      };
      pulseRing(ring1, 0);
      pulseRing(ring2, 400);
      pulseRing(ring3, 800);
    } else {
      iconScale.value = withTiming(1);
      ring1.value = withTiming(0);
      ring2.value = withTiming(0);
      ring3.value = withTiming(0);
    }
  }, [level]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: iconScale.value }] }));

  function makeRingStyle(sv: Animated.SharedValue<number>) {
    return useAnimatedStyle(() => ({
      opacity: (1 - sv.value) * 0.7,
      transform: [{ scale: 1 + sv.value * 0.8 }],
    }));
  }

  const ring1Style = makeRingStyle(ring1);
  const ring2Style = makeRingStyle(ring2);
  const ring3Style = makeRingStyle(ring3);

  const innerContent = (
    <View style={styles.inner}>
      <View style={styles.leftCol}>
        <View style={[styles.orbitRing, ring3Style, { borderColor: riskColor + "30", position: "absolute", width: 110, height: 110, borderRadius: 55 }]} />
        <View style={[styles.orbitRing, ring2Style, { borderColor: riskColor + "40", position: "absolute", width: 90, height: 90, borderRadius: 45 }]} />
        <View style={[styles.orbitRing, ring1Style, { borderColor: riskColor + "50", position: "absolute", width: 72, height: 72, borderRadius: 36 }]} />

        <Animated.View style={[styles.iconCircle, iconStyle, { backgroundColor: riskColor + "18", borderColor: riskColor + "60" }]}>
          <MaterialCommunityIcons name={config.icon} size={30} color={riskColor} />
        </Animated.View>

        <Text style={[styles.scoreText, { color: riskColor, fontFamily: "Inter_700Bold" }]}>
          {Math.round(score)}
        </Text>
      </View>

      <View style={styles.rightCol}>
        <Text style={[styles.levelLabel, { color: riskColor, fontFamily: "Inter_700Bold" }]}>
          {config.label}
        </Text>
        <Text style={[styles.details, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={2}>
          {details}
        </Text>

        <View style={[styles.barTrack, { backgroundColor: colors.muted }]}>
          <View style={[styles.barFill, { width: `${score}%` as any, backgroundColor: riskColor }]} />
          <View style={[styles.barMarker, { left: "75%", backgroundColor: colors.alertRed + "60" }]} />
          <View style={[styles.barMarker, { left: "50%", backgroundColor: colors.alertYellow + "60" }]} />
        </View>

        <View style={styles.scaleRow}>
          <Text style={[styles.scaleLabel, { color: colors.alertGreen }]}>SAFE</Text>
          <Text style={[styles.scaleLabel, { color: colors.alertYellow }]}>CAUTION</Text>
          <Text style={[styles.scaleLabel, { color: colors.alertRed }]}>CRITICAL</Text>
        </View>
      </View>
    </View>
  );

  if (Platform.OS !== "web") {
    return (
      <View style={[styles.container, { borderColor: riskColor + "35", overflow: "hidden", borderRadius: 20 }]}>
        <BlurView intensity={15} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(13,17,23,0.6)" }]} />
        {innerContent}
        <View style={[styles.leftEdge, { backgroundColor: riskColor }]} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { borderColor: riskColor + "35", backgroundColor: "rgba(22,27,34,0.9)" }]}>
      {innerContent}
      <View style={[styles.leftEdge, { backgroundColor: riskColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderWidth: 1,
    position: "relative",
    overflow: "hidden",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    padding: 18,
  },
  leftCol: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  orbitRing: {
    position: "absolute",
    borderWidth: 1.5,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 5,
  },
  scoreText: {
    position: "absolute",
    bottom: -16,
    fontSize: 12,
    lineHeight: 14,
  },
  rightCol: {
    flex: 1,
    gap: 6,
  },
  levelLabel: {
    fontSize: 15,
    letterSpacing: 1,
  },
  details: {
    fontSize: 12,
    lineHeight: 16,
  },
  barTrack: {
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
    position: "relative",
    marginTop: 4,
  },
  barFill: {
    height: 5,
    borderRadius: 3,
  },
  barMarker: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 1.5,
  },
  scaleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scaleLabel: {
    fontSize: 8,
    letterSpacing: 0.5,
    fontFamily: "Inter_500Medium",
  },
  leftEdge: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
});

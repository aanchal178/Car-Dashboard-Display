import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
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
  LOW: { label: "NOMINAL", icon: "shield-check" as const, pulse: false },
  MEDIUM: { label: "CAUTION", icon: "shield-alert" as const, pulse: false },
  HIGH: { label: "HIGH RISK", icon: "shield-off" as const, pulse: true },
  CRITICAL: { label: "CRITICAL", icon: "alert-octagon" as const, pulse: true },
};

export function RiskIndicator({ level, score, details }: RiskIndicatorProps) {
  const colors = useColors();
  const iconScale = useSharedValue(1);
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);

  const riskColor =
    level === "LOW" ? colors.alertGreen
    : level === "MEDIUM" ? colors.alertYellow
    : colors.alertRed;

  const config = RISK_CONFIG[level];

  useEffect(() => {
    cancelAnimation(iconScale);
    cancelAnimation(ring1);
    cancelAnimation(ring2);

    if (config.pulse) {
      iconScale.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 380, easing: Easing.out(Easing.quad) }),
          withTiming(1, { duration: 380, easing: Easing.in(Easing.quad) })
        ),
        -1
      );
      const pulseRing = (sv: Animated.SharedValue<number>, delay: number) => {
        setTimeout(() => {
          sv.value = withRepeat(
            withSequence(
              withTiming(1, { duration: 1100, easing: Easing.out(Easing.quad) }),
              withTiming(0, { duration: 0 })
            ),
            -1
          );
        }, delay);
      };
      pulseRing(ring1, 0);
      pulseRing(ring2, 550);
    } else {
      iconScale.value = withTiming(1, { duration: 300 });
      ring1.value = withTiming(0, { duration: 200 });
      ring2.value = withTiming(0, { duration: 200 });
    }
  }, [level]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: iconScale.value }] }));

  const r1Style = useAnimatedStyle(() => ({
    opacity: (1 - ring1.value) * 0.5,
    transform: [{ scale: 1 + ring1.value * 0.7 }],
  }));

  const r2Style = useAnimatedStyle(() => ({
    opacity: (1 - ring2.value) * 0.5,
    transform: [{ scale: 1 + ring2.value * 0.7 }],
  }));

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow }]}>
      <View style={[styles.leftEdge, { backgroundColor: riskColor }]} />

      <View style={styles.inner}>
        <View style={styles.iconArea}>
          <Animated.View style={[styles.ring, r2Style, { borderColor: riskColor + "35", position: "absolute", width: 80, height: 80, borderRadius: 40 }]} />
          <Animated.View style={[styles.ring, r1Style, { borderColor: riskColor + "50", position: "absolute", width: 64, height: 64, borderRadius: 32 }]} />
          <Animated.View style={[styles.iconCircle, iconStyle, { backgroundColor: riskColor + "15", borderColor: riskColor + "40" }]}>
            <MaterialCommunityIcons name={config.icon} size={28} color={riskColor} />
          </Animated.View>
          <Text style={[styles.scoreLabel, { color: riskColor, fontFamily: "Inter_700Bold" }]}>
            {Math.round(score)}
          </Text>
        </View>

        <View style={styles.dataArea}>
          <View style={styles.labelRow}>
            <View style={[styles.levelPill, { backgroundColor: riskColor + "18", borderColor: riskColor + "40" }]}>
              <Text style={[styles.levelText, { color: riskColor, fontFamily: "Inter_700Bold" }]}>
                {config.label}
              </Text>
            </View>
          </View>
          <Text style={[styles.details, { color: colors.mutedForeground }]} numberOfLines={2}>
            {details}
          </Text>

          <View style={[styles.barTrack, { backgroundColor: colors.muted }]}>
            <View style={[styles.barFill, { width: `${score}%` as any, backgroundColor: riskColor }]} />
            <View style={[styles.marker, { left: "75%", backgroundColor: colors.alertRed + "50" }]} />
            <View style={[styles.marker, { left: "50%", backgroundColor: colors.alertYellow + "50" }]} />
          </View>

          <View style={styles.scaleRow}>
            <Text style={[styles.scaleItem, { color: colors.alertGreen }]}>SAFE</Text>
            <Text style={[styles.scaleItem, { color: colors.alertYellow }]}>CAUTION</Text>
            <Text style={[styles.scaleItem, { color: colors.alertRed }]}>CRITICAL</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  leftEdge: { position: "absolute", left: 0, top: 0, bottom: 0, width: 4 },
  inner: { flexDirection: "row", alignItems: "center", gap: 16, padding: 16, paddingLeft: 20 },
  iconArea: { width: 72, height: 72, alignItems: "center", justifyContent: "center", position: "relative" },
  ring: { position: "absolute", borderWidth: 1.5 },
  iconCircle: { width: 54, height: 54, borderRadius: 27, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  scoreLabel: { position: "absolute", bottom: -14, fontSize: 11 },
  dataArea: { flex: 1, gap: 6 },
  labelRow: { flexDirection: "row" },
  levelPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  levelText: { fontSize: 11, letterSpacing: 1 },
  details: { fontSize: 12, lineHeight: 16, fontFamily: "Inter_400Regular" },
  barTrack: { height: 5, borderRadius: 3, overflow: "hidden", position: "relative" },
  barFill: { height: 5, borderRadius: 3 },
  marker: { position: "absolute", top: 0, bottom: 0, width: 1.5 },
  scaleRow: { flexDirection: "row", justifyContent: "space-between" },
  scaleItem: { fontSize: 8, letterSpacing: 0.5, fontFamily: "Inter_500Medium" },
});

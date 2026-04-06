import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
  Easing,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface RssiRadarProps { rssi: number; snr: number; nodeCount: number; }

function RadarWave({ delay, color }: { delay: number; color: string }) {
  const p = useSharedValue(0);
  useEffect(() => {
    const t = setTimeout(() => {
      p.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2000, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 0 })
        ),
        -1
      );
    }, delay);
    return () => clearTimeout(t);
  }, [delay]);
  const s = useAnimatedStyle(() => {
    const sz = interpolate(p.value, [0, 1], [20, 90]);
    return {
      width: sz, height: sz, borderRadius: sz / 2,
      opacity: interpolate(p.value, [0, 0.3, 1], [0, 0.6, 0]),
      transform: [{ translateX: -sz / 2 + 10 }, { translateY: -sz / 2 + 10 }],
    };
  });
  return <Animated.View style={[styles.wave, s, { borderColor: color }]} />;
}

function rssiQuality(rssi: number) {
  if (rssi > -60) return { label: "EXCELLENT", bars: 4, color: "#4CAF50" };
  if (rssi > -70) return { label: "GOOD", bars: 3, color: "#4CAF50" };
  if (rssi > -80) return { label: "FAIR", bars: 2, color: "#F57C00" };
  if (rssi > -90) return { label: "WEAK", bars: 1, color: "#E53935" };
  return { label: "LOST", bars: 0, color: "#E53935" };
}

export function RssiRadar({ rssi, snr, nodeCount }: RssiRadarProps) {
  const colors = useColors();
  const { label, bars, color } = rssiQuality(rssi);
  const sweep = useSharedValue(0);

  useEffect(() => {
    sweep.value = withRepeat(
      withTiming(360, { duration: 3000, easing: Easing.linear }), -1
    );
  }, []);

  const sweepStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${sweep.value}deg` }] }));

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow }]}>
      <View style={[styles.leftEdge, { backgroundColor: color }]} />

      <View style={styles.radarWrap}>
        <View style={[styles.radarBg, { borderColor: color + "30", backgroundColor: color + "08" }]}>
          <View style={[styles.r1, { borderColor: color + "20" }]} />
          <View style={[styles.r2, { borderColor: color + "28" }]} />
          <View style={[styles.dot, { backgroundColor: color }]} />
          <RadarWave delay={0} color={color} />
          <RadarWave delay={666} color={color} />
          <RadarWave delay={1333} color={color} />
          <Animated.View style={[styles.sweepArm, sweepStyle]}>
            <View style={[styles.sweepLine, { backgroundColor: color + "70" }]} />
            <View style={[styles.sweepHead, { backgroundColor: color }]} />
          </Animated.View>
        </View>
      </View>

      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={[styles.val, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>{rssi.toFixed(0)}</Text>
          <Text style={[styles.unit, { color: color }]}>dBm</Text>
        </View>
        <View style={styles.barsRow}>
          {[1,2,3,4].map(i => (
            <View key={i} style={[styles.bar, {
              height: 8 + i * 6,
              backgroundColor: i <= bars ? color : colors.border,
              opacity: i <= bars ? 1 : 0.5,
            }]} />
          ))}
        </View>
        <Text style={[styles.qualLabel, { color, fontFamily: "Inter_600SemiBold" }]}>{label}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>{snr.toFixed(1)}</Text>
            <Text style={[styles.statKey, { color: colors.mutedForeground }]}>SNR dB</Text>
          </View>
          <View style={[styles.div, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.electricBlue, fontFamily: "Inter_600SemiBold" }]}>{nodeCount}</Text>
            <Text style={[styles.statKey, { color: colors.mutedForeground }]}>NODES</Text>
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
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 14,
    overflow: "hidden",
    position: "relative",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  leftEdge: { position: "absolute", left: 0, top: 0, bottom: 0, width: 4 },
  radarWrap: { paddingLeft: 6 },
  radarBg: { width: 80, height: 80, borderRadius: 40, borderWidth: 1.5, alignItems: "center", justifyContent: "center", position: "relative" },
  r1: { position: "absolute", width: 50, height: 50, borderRadius: 25, borderWidth: 1 },
  r2: { position: "absolute", width: 28, height: 28, borderRadius: 14, borderWidth: 1 },
  dot: { position: "absolute", width: 6, height: 6, borderRadius: 3, zIndex: 10 },
  wave: { position: "absolute", borderWidth: 1.5 },
  sweepArm: { position: "absolute", width: 40, height: 40, top: 20, left: 20, alignItems: "flex-start", justifyContent: "flex-end", transformOrigin: "left top" },
  sweepLine: { position: "absolute", width: 40, height: 1, top: 0, left: 0 },
  sweepHead: { position: "absolute", width: 4, height: 4, borderRadius: 2, right: 0, top: -1.5 },
  info: { flex: 1, gap: 5 },
  topRow: { flexDirection: "row", alignItems: "baseline", gap: 4 },
  val: { fontSize: 28, lineHeight: 32 },
  unit: { fontSize: 12, fontFamily: "Inter_500Medium" },
  barsRow: { flexDirection: "row", alignItems: "flex-end", gap: 3, height: 32 },
  bar: { width: 10, borderRadius: 2 },
  qualLabel: { fontSize: 11, letterSpacing: 1.2 },
  statsRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  statItem: { alignItems: "center", gap: 1 },
  statVal: { fontSize: 14 },
  statKey: { fontSize: 9, letterSpacing: 0.5, fontFamily: "Inter_400Regular" },
  div: { width: 1, height: 24 },
});

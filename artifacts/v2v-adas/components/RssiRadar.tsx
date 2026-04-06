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

interface RssiRadarProps {
  rssi: number;
  snr: number;
  nodeCount: number;
}

function RadarWave({ delay, color }: { delay: number; color: string }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => {
      progress.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2000, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 0 })
        ),
        -1
      );
    }, delay);
    return () => clearTimeout(t);
  }, [delay]);

  const waveStyle = useAnimatedStyle(() => {
    const size = interpolate(progress.value, [0, 1], [20, 90]);
    const half = size / 2;
    return {
      width: size,
      height: size,
      borderRadius: half,
      opacity: interpolate(progress.value, [0, 0.3, 1], [0, 0.7, 0]),
      transform: [{ translateX: -half + 10 }, { translateY: -half + 10 }],
    };
  });

  return (
    <Animated.View style={[styles.wave, waveStyle, { borderColor: color }]} />
  );
}

function rssiQuality(rssi: number) {
  if (rssi > -60) return { label: "EXCELLENT", bars: 4, color: "#3FB950" };
  if (rssi > -70) return { label: "GOOD", bars: 3, color: "#3FB950" };
  if (rssi > -80) return { label: "FAIR", bars: 2, color: "#F0A84A" };
  if (rssi > -90) return { label: "WEAK", bars: 1, color: "#F85149" };
  return { label: "LOST", bars: 0, color: "#F85149" };
}

export function RssiRadar({ rssi, snr, nodeCount }: RssiRadarProps) {
  const colors = useColors();
  const { label, bars, color } = rssiQuality(rssi);
  const scanAngle = useSharedValue(0);

  useEffect(() => {
    scanAngle.value = withRepeat(
      withTiming(360, { duration: 3000, easing: Easing.linear }),
      -1
    );
  }, []);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${scanAngle.value}deg` }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: "rgba(13,17,23,0.85)", borderColor: color + "35" }]}>
      <View style={styles.radarSection}>
        <View style={[styles.radarBg, { borderColor: color + "20" }]}>
          <View style={[styles.radarRing1, { borderColor: color + "15" }]} />
          <View style={[styles.radarRing2, { borderColor: color + "20" }]} />
          <View style={[styles.radarDot, { backgroundColor: color }]} />

          <RadarWave delay={0} color={color} />
          <RadarWave delay={666} color={color} />
          <RadarWave delay={1333} color={color} />

          <Animated.View style={[styles.sweepArm, sweepStyle]}>
            <View style={[styles.sweepLine, { backgroundColor: color + "80" }]} />
            <View style={[styles.sweepHead, { backgroundColor: color }]} />
          </Animated.View>
        </View>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.topRow}>
          <Text style={[styles.rssiValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {rssi.toFixed(0)}
          </Text>
          <Text style={[styles.rssiUnit, { color: color, fontFamily: "Inter_500Medium" }]}>dBm</Text>
        </View>

        <View style={styles.signalBars}>
          {[1, 2, 3, 4].map((i) => (
            <View
              key={i}
              style={[
                styles.bar,
                {
                  height: 8 + i * 6,
                  backgroundColor: i <= bars ? color : colors.border,
                  opacity: i <= bars ? 1 : 0.3,
                },
              ]}
            />
          ))}
        </View>

        <Text style={[styles.qualityLabel, { color, fontFamily: "Inter_600SemiBold" }]}>
          {label}
        </Text>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              {snr.toFixed(1)}
            </Text>
            <Text style={[styles.statKey, { color: colors.mutedForeground }]}>SNR dB</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.electricBlue, fontFamily: "Inter_600SemiBold" }]}>
              {nodeCount}
            </Text>
            <Text style={[styles.statKey, { color: colors.mutedForeground }]}>NODES</Text>
          </View>
        </View>
      </View>

      <View style={[styles.accentBar, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 14,
    overflow: "hidden",
    position: "relative",
  },
  radarSection: {
    alignItems: "center",
    justifyContent: "center",
  },
  radarBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
    position: "relative",
  },
  radarRing1: {
    position: "absolute",
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
  },
  radarRing2: {
    position: "absolute",
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
  },
  radarDot: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    zIndex: 10,
  },
  wave: {
    position: "absolute",
    borderWidth: 1.5,
  },
  sweepArm: {
    position: "absolute",
    width: 40,
    height: 40,
    top: 20,
    left: 20,
    alignItems: "flex-start",
    justifyContent: "flex-end",
    transformOrigin: "left top",
  },
  sweepLine: {
    position: "absolute",
    width: 40,
    height: 1,
    top: 0,
    left: 0,
  },
  sweepHead: {
    position: "absolute",
    width: 4,
    height: 4,
    borderRadius: 2,
    right: 0,
    top: -1.5,
  },
  infoSection: {
    flex: 1,
    gap: 6,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  rssiValue: {
    fontSize: 28,
    lineHeight: 32,
  },
  rssiUnit: {
    fontSize: 12,
  },
  signalBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 3,
    height: 32,
  },
  bar: {
    width: 9,
    borderRadius: 2,
  },
  qualityLabel: {
    fontSize: 11,
    letterSpacing: 1.2,
  },
  statsGrid: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 2,
  },
  statItem: {
    alignItems: "center",
    gap: 1,
  },
  statVal: {
    fontSize: 14,
  },
  statKey: {
    fontSize: 9,
    letterSpacing: 0.5,
    fontFamily: "Inter_400Regular",
  },
  divider: {
    width: 1,
    height: 24,
  },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
});

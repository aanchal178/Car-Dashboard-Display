import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Sparkline } from "./Sparkline";
import type { LoRaNode, SparklinePoint } from "@/lib/models/telemetry";

interface VehicleNodeCardProps {
  node: LoRaNode;
  speedHistory: SparklinePoint[];
  distance: number;
  index: number;
}

function rssiMeta(rssi: number): { label: string; color: string; bars: number; icon: string } {
  if (rssi > -60) return { label: "Excellent", color: "#4CAF50", bars: 4, icon: "signal-cellular-3" };
  if (rssi > -70) return { label: "Good", color: "#4CAF50", bars: 3, icon: "signal-cellular-2" };
  if (rssi > -80) return { label: "Fair", color: "#F57C00", bars: 2, icon: "signal-cellular-1" };
  if (rssi > -90) return { label: "Weak", color: "#E53935", bars: 1, icon: "signal-cellular-outline" };
  return { label: "Lost", color: "#E53935", bars: 0, icon: "signal-cellular-outline" };
}

function formatDistance(m: number) {
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(2)} km`;
}

export function VehicleNodeCard({ node, speedHistory, distance, index }: VehicleNodeCardProps) {
  const colors = useColors();
  const { label: qualityLabel, color: qualityColor, bars } = rssiMeta(node.rssi);
  const isOnline = Date.now() - node.lastSeen < 3000;

  const mounted = useSharedValue(0);
  const prevSpeed = useRef(node.speed);
  const speedFlash = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => {
      mounted.value = withSpring(1, { damping: 16, stiffness: 120 });
    }, index * 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (Math.abs(node.speed - prevSpeed.current) > 1) {
      prevSpeed.current = node.speed;
      speedFlash.value = withTiming(1, { duration: 80 }, () => {
        speedFlash.value = withTiming(0, { duration: 400 });
      });
    }
  }, [node.speed]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: mounted.value,
    transform: [{ translateY: (1 - mounted.value) * 20 }],
  }));

  const flashStyle = useAnimatedStyle(() => ({
    opacity: speedFlash.value * 0.15,
  }));

  const statusColor = isOnline ? colors.alertGreen : colors.alertRed;

  return (
    <Animated.View style={[styles.card, cardStyle, { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: qualityColor, borderRadius: 16 }, flashStyle]} />

      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.electricBlue + "15", borderColor: colors.electricBlue + "40" }]}>
          <MaterialCommunityIcons name="car" size={16} color={colors.electricBlue} />
        </View>
        <View style={styles.idBlock}>
          <Text style={[styles.nodeId, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {node.label.toUpperCase()}
          </Text>
          <View style={styles.onlineRow}>
            <View style={[styles.onlineDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.onlineText, { color: statusColor }]}>{isOnline ? "ONLINE" : "STALE"}</Text>
          </View>
        </View>
      </View>

      <View style={styles.speedRow}>
        <Text style={[styles.speedVal, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          {Math.round(node.speed)}
        </Text>
        <Text style={[styles.speedUnit, { color: colors.mutedForeground }]}>km/h</Text>
      </View>

      {speedHistory.length >= 2 ? (
        <View style={styles.sparkWrap}>
          <Sparkline
            data={speedHistory}
            color={colors.electricBlue}
            width={130}
            height={32}
          />
        </View>
      ) : <View style={{ height: 32 }} />}

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <MaterialCommunityIcons name="map-marker-distance" size={12} color={colors.mutedForeground} />
          <Text style={[styles.footerText, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            {formatDistance(distance)}
          </Text>
        </View>
        <View style={styles.footerItem}>
          <View style={styles.signalBars}>
            {[1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[
                  styles.sigBar,
                  {
                    height: 4 + i * 3,
                    backgroundColor: i <= bars ? qualityColor : colors.border,
                  },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.footerText, { color: qualityColor, fontFamily: "Inter_600SemiBold" }]}>
            {Math.round(node.rssi)} dBm
          </Text>
        </View>
      </View>

      <View style={[styles.bottomBar, { backgroundColor: qualityColor }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 160,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginRight: 10,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
    position: "relative",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  idBlock: { flex: 1 },
  nodeId: { fontSize: 12, letterSpacing: 0.5 },
  onlineRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  onlineDot: { width: 5, height: 5, borderRadius: 3 },
  onlineText: { fontSize: 9, letterSpacing: 0.5, fontFamily: "Inter_500Medium" },
  speedRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginBottom: 4,
  },
  speedVal: { fontSize: 26, lineHeight: 30 },
  speedUnit: { fontSize: 11, fontFamily: "Inter_400Regular" },
  sparkWrap: { marginBottom: 8 },
  divider: { height: StyleSheet.hairlineWidth, marginBottom: 8 },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  footerItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  footerText: { fontSize: 10 },
  signalBars: { flexDirection: "row", alignItems: "flex-end", gap: 2 },
  sigBar: { width: 4, borderRadius: 2 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, height: 3, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
});

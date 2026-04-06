import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Sparkline } from "./Sparkline";
import type { LoRaNode, SparklinePoint } from "@/lib/models/telemetry";

// Neutral Gray for other-vehicle telemetry (per HMI spec: #94A3B8)
const PEER_COLOR = "#94A3B8";
// Safety Spectrum thresholds
const DIST_WARNING_M = 50; // < 50 m → amber

interface VehicleNodeCardProps {
  node: LoRaNode;
  speedHistory: SparklinePoint[];
  distance: number;
  index: number;
}

function rssiMeta(rssi: number): { label: string; color: string; bars: number } {
  if (rssi > -60) return { label: "Excellent", color: "#10B981", bars: 4 };
  if (rssi > -70) return { label: "Good",      color: "#10B981", bars: 3 };
  if (rssi > -80) return { label: "Fair",      color: "#F59E0B", bars: 2 };
  if (rssi > -90) return { label: "Weak",      color: "#DC2626", bars: 1 };
  return            { label: "Lost",      color: "#DC2626", bars: 0 };
}

function formatDistance(m: number) {
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(2)} km`;
}

export function VehicleNodeCard({ node, speedHistory, distance, index }: VehicleNodeCardProps) {
  const colors = useColors();
  const { color: qualityColor, bars } = rssiMeta(node.rssi);
  const isOnline = Date.now() - node.lastSeen < 3000;
  const statusColor = isOnline ? colors.alertGreen : colors.alertRed;

  // Distance-based warning: amber if < 50 m
  const distColor = distance > 0 && distance < DIST_WARNING_M ? "#F59E0B" : PEER_COLOR;

  const mounted = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => {
      mounted.value = withSpring(1, { damping: 16, stiffness: 120 });
    }, index * 80);
    return () => clearTimeout(t);
  }, []);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: mounted.value,
    transform: [{ translateY: (1 - mounted.value) * 20 }],
  }));

  return (
    <Animated.View
      style={[
        styles.card,
        cardStyle,
        { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow },
      ]}
    >
      {/* Bottom RSSI quality bar (signal strength IS a threshold metric) */}
      <View style={[styles.bottomBar, { backgroundColor: qualityColor }]} />

      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: PEER_COLOR + "18", borderColor: PEER_COLOR + "40" }]}>
          <MaterialCommunityIcons name="car" size={16} color={PEER_COLOR} />
        </View>
        <View style={styles.idBlock}>
          <Text style={[styles.nodeId, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {node.label.toUpperCase()}
          </Text>
          <View style={styles.onlineRow}>
            <View style={[styles.onlineDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.onlineText, { color: statusColor }]}>
              {isOnline ? "ONLINE" : "STALE"}
            </Text>
          </View>
        </View>
      </View>

      {/* Speed: neutral gray — this is another vehicle's data */}
      <View style={styles.speedRow}>
        <Text style={[styles.speedVal, {
          color: PEER_COLOR,
          fontFamily: "Inter_700Bold",
          fontVariant: ["tabular-nums"],
        }]}>
          {Math.round(node.speed)}
        </Text>
        <Text style={[styles.speedUnit, { color: colors.mutedForeground }]}>km/h</Text>
      </View>

      {speedHistory.length >= 2 ? (
        <View style={styles.sparkWrap}>
          <Sparkline data={speedHistory} color={PEER_COLOR} width={130} height={32} />
        </View>
      ) : <View style={{ height: 32 }} />}

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.footer}>
        {/* Distance — amber if < 50 m */}
        <View style={styles.footerItem}>
          <MaterialCommunityIcons
            name="map-marker-distance"
            size={12}
            color={distColor}
          />
          <Text style={[styles.footerText, { color: distColor, fontFamily: "Inter_600SemiBold" }]}>
            {formatDistance(distance)}
          </Text>
        </View>
        {/* RSSI signal bars — state-based threshold metric */}
        <View style={styles.footerItem}>
          <View style={styles.signalBars}>
            {[1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[
                  styles.sigBar,
                  { height: 4 + i * 3, backgroundColor: i <= bars ? qualityColor : colors.border },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.footerText, { color: qualityColor, fontFamily: "Inter_600SemiBold" }]}>
            {Math.round(node.rssi)} dBm
          </Text>
        </View>
      </View>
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
  header: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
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
  speedRow: { flexDirection: "row", alignItems: "baseline", gap: 4, marginBottom: 4 },
  speedVal: { fontSize: 26, lineHeight: 30 },
  speedUnit: { fontSize: 11, fontFamily: "Inter_400Regular" },
  sparkWrap: { marginBottom: 8 },
  divider: { height: StyleSheet.hairlineWidth, marginBottom: 8 },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  footerItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  footerText: { fontSize: 10 },
  signalBars: { flexDirection: "row", alignItems: "flex-end", gap: 2 },
  sigBar: { width: 4, borderRadius: 2 },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
});

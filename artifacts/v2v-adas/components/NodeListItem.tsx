import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { LoRaNode } from "@/lib/models/telemetry";

interface NodeListItemProps {
  node: LoRaNode;
  index?: number;
  distance?: number;
}

function rssiQuality(rssi: number): { label: string; color: string; bars: number } {
  if (rssi > -60) return { label: "Excellent", color: "#4CAF50", bars: 4 };
  if (rssi > -70) return { label: "Good", color: "#4CAF50", bars: 3 };
  if (rssi > -80) return { label: "Fair", color: "#F57C00", bars: 2 };
  if (rssi > -90) return { label: "Weak", color: "#E53935", bars: 1 };
  return { label: "Poor", color: "#E53935", bars: 0 };
}

function formatDist(m: number) {
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(2)} km`;
}

export function NodeListItem({ node, index = 0, distance = 0 }: NodeListItemProps) {
  const colors = useColors();
  const { label: qualityLabel, color: qualityColor, bars } = rssiQuality(node.rssi);
  const secAgo = Math.round((Date.now() - node.lastSeen) / 1000);
  const isRecent = secAgo < 3;

  const translateX = useSharedValue(-40);
  const opacity = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => {
      translateX.value = withSpring(0, { damping: 18, stiffness: 120 });
      opacity.value = withSpring(1, { damping: 18, stiffness: 120 });
    }, index * 60);
    return () => clearTimeout(t);
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.card, animStyle, {
      backgroundColor: colors.card,
      borderColor: colors.border,
      shadowColor: colors.shadow,
    }]}>
      <View style={[styles.statusBar, { backgroundColor: qualityColor }]} />

      <View style={[styles.avatar, {
        backgroundColor: colors.electricBlue + "15",
        borderColor: colors.electricBlue + "40",
      }]}>
        <MaterialCommunityIcons name="car" size={18} color={colors.electricBlue} />
      </View>

      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={[styles.nodeId, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {node.id.toUpperCase()}
          </Text>
          <View style={[styles.qualBadge, { backgroundColor: qualityColor + "18", borderColor: qualityColor + "40" }]}>
            <View style={[styles.qualDot, { backgroundColor: qualityColor }]} />
            <Text style={[styles.qualText, { color: qualityColor, fontFamily: "Inter_600SemiBold" }]}>
              {qualityLabel}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="speedometer" size={11} color={colors.mutedForeground} />
            <Text style={[styles.statTxt, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              {Math.round(node.speed)} km/h
            </Text>
          </View>

          {distance > 0 && (
            <View style={styles.stat}>
              <MaterialCommunityIcons name="map-marker-distance" size={11} color={colors.mutedForeground} />
              <Text style={[styles.statTxt, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                {formatDist(distance)}
              </Text>
            </View>
          )}

          <View style={styles.stat}>
            <MaterialCommunityIcons name="clock-outline" size={11} color={colors.mutedForeground} />
            <Text style={[styles.statTxt, { color: isRecent ? colors.alertGreen : colors.mutedForeground }]}>
              {isRecent ? "Now" : `${secAgo}s ago`}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.rightCol}>
        <View style={styles.signalBars}>
          {[1, 2, 3, 4].map((i) => (
            <View
              key={i}
              style={[
                styles.sigBar,
                {
                  height: 6 + i * 4,
                  backgroundColor: i <= bars ? qualityColor : colors.border,
                  opacity: i <= bars ? 1 : 0.5,
                },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.rssiText, { color: colors.mutedForeground }]}>
          {Math.round(node.rssi)} dBm
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
    position: "relative",
  },
  statusBar: { position: "absolute", left: 0, top: 0, bottom: 0, width: 4 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    marginLeft: 8,
  },
  info: { flex: 1, gap: 6 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  nodeId: { fontSize: 13, letterSpacing: 0.5 },
  qualBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
  },
  qualDot: { width: 5, height: 5, borderRadius: 3 },
  qualText: { fontSize: 10 },
  statsRow: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  stat: { flexDirection: "row", alignItems: "center", gap: 4 },
  statTxt: { fontSize: 11 },
  rightCol: { alignItems: "center", gap: 4 },
  signalBars: { flexDirection: "row", alignItems: "flex-end", gap: 2 },
  sigBar: { width: 5, borderRadius: 2 },
  rssiText: { fontSize: 9, fontFamily: "Inter_400Regular" },
});

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { LoRaNode } from "@/lib/models/telemetry";

interface NodeListItemProps {
  node: LoRaNode;
}

function rssiQuality(rssi: number): { label: string; color: string } {
  if (rssi > -60) return { label: "Excellent", color: "#3FB950" };
  if (rssi > -75) return { label: "Good", color: "#58A6FF" };
  if (rssi > -85) return { label: "Fair", color: "#F0A84A" };
  return { label: "Poor", color: "#F85149" };
}

export function NodeListItem({ node }: NodeListItemProps) {
  const colors = useColors();
  const { label: qualityLabel, color: qualityColor } = rssiQuality(node.rssi);
  const secAgo = Math.round((Date.now() - node.lastSeen) / 1000);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.glassBackground,
          borderColor: colors.glassBorder,
        },
      ]}
    >
      <View
        style={[
          styles.avatar,
          { backgroundColor: colors.electricBlue + "20", borderColor: colors.electricBlue + "50" },
        ]}
      >
        <Text style={[styles.avatarText, { color: colors.electricBlue, fontFamily: "Inter_700Bold" }]}>
          {node.label}
        </Text>
      </View>

      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={[styles.nodeId, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            {node.id.toUpperCase()}
          </Text>
          <View style={[styles.qualityBadge, { backgroundColor: qualityColor + "20" }]}>
            <Text style={[styles.qualityText, { color: qualityColor, fontFamily: "Inter_500Medium" }]}>
              {qualityLabel}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="antenna" size={11} color={colors.mutedForeground} />
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              {Math.round(node.rssi)} dBm
            </Text>
          </View>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="speedometer" size={11} color={colors.mutedForeground} />
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              {Math.round(node.speed)} km/h
            </Text>
          </View>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="clock-outline" size={11} color={colors.mutedForeground} />
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              {secAgo}s ago
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.rssiBar, { backgroundColor: colors.muted }]}>
        <View
          style={[
            styles.rssiBarFill,
            {
              height: `${Math.max(0, Math.min(100, ((node.rssi + 100) / 40) * 100))}%` as any,
              backgroundColor: qualityColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  avatarText: {
    fontSize: 12,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  nodeId: {
    fontSize: 13,
  },
  qualityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  qualityText: {
    fontSize: 10,
    letterSpacing: 0.3,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  statText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
  rssiBar: {
    width: 6,
    height: 40,
    borderRadius: 3,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  rssiBarFill: {
    width: 6,
    borderRadius: 3,
  },
});

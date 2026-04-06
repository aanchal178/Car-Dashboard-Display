import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { GpsPosition, LoRaNode } from "@/lib/models/telemetry";

interface LiveMapProps {
  hostPosition: GpsPosition;
  loraNodes: LoRaNode[];
  riskColor: string;
}

export function LiveMap({ hostPosition, loraNodes, riskColor }: LiveMapProps) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.mapContainer,
        { borderColor: colors.glassBorder, backgroundColor: colors.card },
      ]}
    >
      <View style={styles.mapHeader}>
        <MaterialCommunityIcons
          name="map-marker-radius"
          size={14}
          color={colors.electricBlue}
        />
        <Text
          style={[
            styles.mapTitle,
            { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
          ]}
        >
          V2V NETWORK
        </Text>
        <View style={[styles.nodeBadge, { backgroundColor: colors.electricBlue + "20" }]}>
          <Text style={[styles.nodeCount, { color: colors.electricBlue, fontFamily: "Inter_600SemiBold" }]}>
            {loraNodes.length} NODES
          </Text>
        </View>
      </View>

      <View style={[styles.webMap, { backgroundColor: colors.secondary }]}>
        <View style={[styles.radarRing, { borderColor: riskColor + "30", width: 80, height: 80, borderRadius: 40, position: "absolute", left: "50%", top: "50%", marginLeft: -40, marginTop: -40 }]} />
        <View style={[styles.radarRing, { borderColor: riskColor + "20", width: 130, height: 130, borderRadius: 65, position: "absolute", left: "50%", top: "50%", marginLeft: -65, marginTop: -65 }]} />
        <View style={[styles.radarRing, { borderColor: riskColor + "10", width: 180, height: 180, borderRadius: 90, position: "absolute", left: "50%", top: "50%", marginLeft: -90, marginTop: -90 }]} />

        <View style={[styles.hostDot, { backgroundColor: riskColor + "30", borderColor: riskColor }]}>
          <MaterialCommunityIcons name="car" size={12} color={riskColor} />
        </View>

        {loraNodes.map((node, i) => {
          const angle = (i / Math.max(loraNodes.length, 1)) * Math.PI * 2;
          const dist = 30 + (i % 2) * 12;
          const left = 50 + Math.cos(angle) * dist;
          const top = 50 + Math.sin(angle) * dist;
          return (
            <View
              key={node.id}
              style={[
                styles.nodeDot,
                {
                  backgroundColor: colors.electricBlue + "25",
                  borderColor: colors.electricBlue,
                  left: `${Math.max(5, Math.min(90, left))}%` as any,
                  top: `${Math.max(5, Math.min(90, top))}%` as any,
                },
              ]}
            >
              <Text style={[styles.nodeDotLabel, { color: colors.electricBlue }]}>{node.label}</Text>
            </View>
          );
        })}

        <View style={styles.coordOverlay}>
          <Text style={[styles.coordText, { color: colors.mutedForeground }]}>
            {hostPosition.latitude.toFixed(4)}°N {Math.abs(hostPosition.longitude).toFixed(4)}°W
          </Text>
        </View>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: riskColor }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Host</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.electricBlue }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Ghost Nodes</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  mapHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  mapTitle: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    flex: 1,
  },
  nodeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  nodeCount: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  webMap: {
    height: 200,
    position: "relative",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  radarRing: {
    borderWidth: 1,
  },
  hostDot: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  nodeDot: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -11,
    marginTop: -11,
    zIndex: 5,
  },
  nodeDotLabel: {
    fontSize: 7,
    fontFamily: "Inter_700Bold",
  },
  coordOverlay: {
    position: "absolute",
    bottom: 6,
    right: 10,
  },
  coordText: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
  },
  legend: {
    flexDirection: "row",
    gap: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
});

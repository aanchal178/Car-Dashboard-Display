import React, { useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
  Animated as RNAnimated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useTelemetry } from "@/lib/providers/TelemetryProvider";
import { NodeListItem } from "@/components/NodeListItem";
import { ConnectionStatus } from "@/components/ConnectionStatus";

export default function NodesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { latest, nodeDistances } = useTelemetry();
  const nodes = latest?.loraNodes ?? [];
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const avgRssi = nodes.length > 0
    ? nodes.reduce((s, n) => s + n.rssi, 0) / nodes.length
    : 0;

  const strongCount = nodes.filter((n) => n.rssi > -70).length;

  function rssiQuality(rssi: number) {
    if (rssi > -60) return { label: "Excellent", color: colors.alertGreen };
    if (rssi > -70) return { label: "Good", color: colors.alertGreen };
    if (rssi > -80) return { label: "Fair", color: colors.alertYellow };
    return { label: "Weak", color: colors.alertRed };
  }

  const { label: avgLabel, color: avgColor } = rssiQuality(avgRssi);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, {
        paddingTop: topPad + 8,
        backgroundColor: colors.card,
        borderBottomColor: colors.border,
        shadowColor: colors.shadow,
      }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            LoRa Network
          </Text>
          <Text style={[styles.sub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {nodes.length} node{nodes.length !== 1 ? "s" : ""} detected
          </Text>
        </View>
        <ConnectionStatus />
      </View>

      <View style={[styles.statsBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.statCell}>
          <Text style={[styles.statVal, { color: colors.electricBlue, fontFamily: "Inter_700Bold" }]}>
            {nodes.length}
          </Text>
          <Text style={[styles.statKey, { color: colors.mutedForeground }]}>NODES</Text>
        </View>

        <View style={[styles.statDiv, { backgroundColor: colors.border }]} />

        <View style={styles.statCell}>
          <Text style={[styles.statVal, { color: avgColor, fontFamily: "Inter_700Bold" }]}>
            {nodes.length > 0 ? avgRssi.toFixed(0) : "—"}
          </Text>
          <Text style={[styles.statKey, { color: colors.mutedForeground }]}>AVG dBm</Text>
          {nodes.length > 0 && (
            <View style={[styles.qualChip, { backgroundColor: avgColor + "18" }]}>
              <Text style={[styles.qualChipText, { color: avgColor }]}>{avgLabel}</Text>
            </View>
          )}
        </View>

        <View style={[styles.statDiv, { backgroundColor: colors.border }]} />

        <View style={styles.statCell}>
          <Text style={[styles.statVal, { color: colors.alertGreen, fontFamily: "Inter_700Bold" }]}>
            {strongCount}
          </Text>
          <Text style={[styles.statKey, { color: colors.mutedForeground }]}>STRONG</Text>
        </View>

        <View style={[styles.statDiv, { backgroundColor: colors.border }]} />

        <View style={styles.statCell}>
          <Text style={[styles.statVal, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {nodes.length > 0
              ? Math.round(nodes.reduce((s, n) => s + n.speed, 0) / nodes.length)
              : "—"}
          </Text>
          <Text style={[styles.statKey, { color: colors.mutedForeground }]}>AVG km/h</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 100 : insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {nodes.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
              <MaterialCommunityIcons name="antenna" size={40} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              No Nodes in Range
            </Text>
            <Text style={[styles.emptyBody, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Scanning for LoRa-equipped vehicles...
            </Text>
          </View>
        ) : (
          <>
            <Text style={[styles.listHeader, { color: colors.mutedForeground }]}>
              ACTIVE PEERS — sorted by signal strength
            </Text>
            {[...nodes]
              .sort((a, b) => b.rssi - a.rssi)
              .map((node, index) => (
                <NodeListItem
                  key={node.id}
                  node={node}
                  index={index}
                  distance={nodeDistances[node.id] ?? 0}
                />
              ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
    zIndex: 10,
  },
  title: { fontSize: 22, letterSpacing: 0.5 },
  sub: { fontSize: 12, marginTop: 2 },
  statsBar: {
    flexDirection: "row",
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  statCell: { flex: 1, alignItems: "center", gap: 3 },
  statVal: { fontSize: 20, lineHeight: 24 },
  statKey: { fontSize: 9, letterSpacing: 0.5, fontFamily: "Inter_400Regular" },
  statDiv: { width: 1, alignSelf: "stretch", marginVertical: 4 },
  qualChip: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8, marginTop: 2 },
  qualChipText: { fontSize: 9, letterSpacing: 0.3, fontFamily: "Inter_500Medium" },
  list: { padding: 16, gap: 0 },
  listHeader: {
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
    fontFamily: "Inter_500Medium",
    marginBottom: 10,
  },
  empty: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 48,
    paddingHorizontal: 24,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 20,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { fontSize: 16 },
  emptyBody: { fontSize: 13, textAlign: "center", lineHeight: 18 },
});

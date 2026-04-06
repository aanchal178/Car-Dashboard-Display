import React from "react";
import { View, Text, ScrollView, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useTelemetry } from "@/lib/providers/TelemetryProvider";
import { NodeListItem } from "@/components/NodeListItem";
import { ConnectionStatus } from "@/components/ConnectionStatus";

export default function NodesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { latest } = useTelemetry();
  const nodes = latest?.loraNodes ?? [];
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const avgRssi =
    nodes.length > 0
      ? nodes.reduce((s, n) => s + n.rssi, 0) / nodes.length
      : 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 8,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View>
          <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            LoRa Network
          </Text>
          <Text style={[styles.sub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {nodes.length} nodes active
          </Text>
        </View>
        <ConnectionStatus />
      </View>

      <View style={[styles.statsRow, { borderBottomColor: colors.border }]}>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.electricBlue, fontFamily: "Inter_700Bold" }]}>
            {nodes.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            NODES
          </Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.electricBlue, fontFamily: "Inter_700Bold" }]}>
            {avgRssi.toFixed(0)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            AVG RSSI
          </Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.alertGreen, fontFamily: "Inter_700Bold" }]}>
            {nodes.filter((n) => n.rssi > -75).length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            STRONG
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.list,
          {
            paddingBottom:
              Platform.OS === "web" ? 100 : insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {nodes.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="antenna"
              size={48}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              No LoRa nodes detected
            </Text>
          </View>
        ) : (
          nodes.map((node) => <NodeListItem key={node.id} node={node} />)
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
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 22, letterSpacing: 1 },
  sub: { fontSize: 12, marginTop: 1 },
  statsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  stat: { flex: 1, alignItems: "center" },
  statValue: { fontSize: 22, lineHeight: 26 },
  statLabel: { fontSize: 10, letterSpacing: 0.5, fontFamily: "Inter_400Regular", marginTop: 2 },
  statDivider: { width: 1, height: 40, alignSelf: "center" },
  list: { padding: 16, gap: 0 },
  empty: { alignItems: "center", gap: 12, paddingTop: 60 },
  emptyText: { fontSize: 14 },
});

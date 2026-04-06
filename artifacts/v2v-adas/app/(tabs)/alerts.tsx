import React from "react";
import { View, Text, FlatList, StyleSheet, Platform, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useAlerts } from "@/lib/providers/AlertProvider";
import type { Alert } from "@/lib/providers/AlertProvider";
import type { RiskLevel } from "@/lib/models/telemetry";

function AlertRow({ item, onDismiss, colors }: { item: Alert; onDismiss: () => void; colors: any }) {
  const alertColor =
    item.level === "CRITICAL"
      ? colors.alertRed
      : item.level === "HIGH"
        ? colors.alertRed
        : item.level === "MEDIUM"
          ? colors.alertYellow
          : colors.alertGreen;

  const icon =
    item.level === "CRITICAL"
      ? "alert-octagon"
      : item.level === "HIGH"
        ? "alert-circle"
        : item.level === "MEDIUM"
          ? "alert"
          : "check-circle";

  const timeAgo = Math.round((Date.now() - item.timestamp) / 1000);
  const timeStr = timeAgo < 60 ? `${timeAgo}s ago` : `${Math.round(timeAgo / 60)}m ago`;

  return (
    <View
      style={[
        styles.alertRow,
        {
          backgroundColor: colors.glassBackground,
          borderColor: alertColor + "40",
          borderLeftColor: alertColor,
        },
      ]}
    >
      <View style={[styles.alertIcon, { backgroundColor: alertColor + "20" }]}>
        <MaterialCommunityIcons name={icon as any} size={18} color={alertColor} />
      </View>
      <View style={styles.alertInfo}>
        <View style={styles.alertTopRow}>
          <Text style={[styles.alertLevel, { color: alertColor, fontFamily: "Inter_600SemiBold" }]}>
            {item.level}
          </Text>
          <Text style={[styles.alertTime, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {timeStr}
          </Text>
        </View>
        <Text style={[styles.alertMessage, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
          {item.message}
        </Text>
      </View>
      <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <MaterialCommunityIcons name="close" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>
    </View>
  );
}

export default function AlertsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { alerts, dismissAlert } = useAlerts();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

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
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          Alert Log
        </Text>
        <View style={[styles.badge, { backgroundColor: colors.alertRed + "20" }]}>
          <Text style={[styles.badgeText, { color: colors.alertRed, fontFamily: "Inter_600SemiBold" }]}>
            {alerts.length}
          </Text>
        </View>
      </View>

      <FlatList
        data={alerts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          {
            paddingBottom:
              Platform.OS === "web" ? 100 : insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="shield-check"
              size={48}
              color={colors.alertGreen}
            />
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              No alerts recorded
            </Text>
            <Text style={[styles.emptySubText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              System is monitoring for risks
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <AlertRow
            item={item}
            onDismiss={() => dismissAlert(item.id)}
            colors={colors}
          />
        )}
        scrollEnabled={alerts.length > 0}
      />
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
  badge: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  badgeText: { fontSize: 13 },
  list: { padding: 16, gap: 10 },
  alertRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderLeftWidth: 3,
    marginBottom: 10,
  },
  alertIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  alertInfo: { flex: 1, gap: 3 },
  alertTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  alertLevel: { fontSize: 12, letterSpacing: 0.5 },
  alertTime: { fontSize: 11 },
  alertMessage: { fontSize: 13, lineHeight: 17 },
  empty: { alignItems: "center", gap: 10, paddingTop: 80 },
  emptyText: { fontSize: 15 },
  emptySubText: { fontSize: 12 },
});

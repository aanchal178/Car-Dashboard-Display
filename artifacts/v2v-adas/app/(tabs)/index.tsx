import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
  StatusBar,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useTelemetry } from "@/lib/providers/TelemetryProvider";
import { VehicleView3D } from "@/components/VehicleView3D";
import { TelemetryTile } from "@/components/TelemetryTile";
import { RiskIndicator } from "@/components/RiskIndicator";
import { RssiRadar } from "@/components/RssiRadar";
import { VehicleNodeCard } from "@/components/VehicleNodeCard";
import { LiveMap } from "@/components/LiveMap";
import { AlertOverlay } from "@/components/AlertOverlay";
import { ConnectionStatus } from "@/components/ConnectionStatus";

function SectionHeader({ title, count }: { title: string; count?: number }) {
  const colors = useColors();
  return (
    <View style={sectionStyles.row}>
      <Text style={[sectionStyles.title, { color: colors.mutedForeground }]}>{title}</Text>
      {count !== undefined && (
        <View style={[sectionStyles.badge, { backgroundColor: colors.electricBlue + "18" }]}>
          <Text style={[sectionStyles.badgeText, { color: colors.electricBlue, fontFamily: "Inter_600SemiBold" }]}>
            {count}
          </Text>
        </View>
      )}
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, marginBottom: 8 },
  title: { fontSize: 10, letterSpacing: 1, textTransform: "uppercase", fontFamily: "Inter_500Medium" },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10 },
  badgeText: { fontSize: 11 },
});

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    latest, speedHistory, rssiHistory, riskLevel, riskScore,
    nodeSpeedHistories, nodeDistances,
  } = useTelemetry();

  const riskColor =
    riskLevel === "LOW" ? colors.alertGreen
    : riskLevel === "MEDIUM" ? colors.alertYellow
    : colors.alertRed;

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const speed = latest?.speed ?? 0;
  const rssi = latest?.rssi ?? -100;
  const yaw = latest?.orientation?.yaw ?? 0;
  const pitch = latest?.orientation?.pitch ?? 0;
  const roll = latest?.orientation?.roll ?? 0;
  const ax = latest?.acceleration?.x ?? 0;
  const ay = latest?.acceleration?.y ?? 0;
  const az = latest?.acceleration?.z ?? 9.8;
  const lat = latest?.gps?.latitude ?? 37.7749;
  const lon = latest?.gps?.longitude ?? -122.4194;
  const snr = latest?.snr ?? 0;
  const nodes = latest?.loraNodes ?? [];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border, backgroundColor: colors.card, shadowColor: colors.shadow }]}>
        <View style={styles.headerLeft}>
          <View style={styles.titleRow}>
            <View style={[styles.titlePill, { backgroundColor: riskColor + "18", borderColor: riskColor + "40" }]}>
              <View style={[styles.titleDot, { backgroundColor: riskColor }]} />
              <Text style={[styles.riskLabel, { color: riskColor, fontFamily: "Inter_700Bold" }]}>{riskLevel}</Text>
            </View>
          </View>
          <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            V2V-ADAS
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            LoRa Mesh · {nodes.length} Node{nodes.length !== 1 ? "s" : ""} in Range
          </Text>
        </View>
        <ConnectionStatus />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: Platform.OS === "web" ? 110 : insets.bottom + 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.vehicleCard, {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        }]}>
          <View style={styles.vehicleTop}>
            <Text style={[styles.tag, { color: colors.mutedForeground }]}>3D ORIENTATION</Text>
            <View style={styles.eulerRow}>
              {[
                { k: "YAW", v: ((yaw * 180) / Math.PI).toFixed(1) },
                { k: "PITCH", v: ((pitch * 180) / Math.PI).toFixed(1) },
                { k: "ROLL", v: ((roll * 180) / Math.PI).toFixed(1) },
              ].map(({ k, v }) => (
                <View key={k} style={[styles.eulerPill, { backgroundColor: colors.electricBlue + "12", borderColor: colors.electricBlue + "35" }]}>
                  <Text style={[styles.eulerKey, { color: colors.mutedForeground }]}>{k}</Text>
                  <Text style={[styles.eulerVal, { color: colors.electricBlue, fontFamily: "Inter_600SemiBold" }]}>{v}°</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={styles.vehicleCenter}>
            <VehicleView3D yaw={yaw} pitch={pitch} roll={roll} riskColor={riskColor} />
          </View>
        </View>

        <View style={styles.bentoRow}>
          <View style={styles.bentoA}>
            <TelemetryTile
              label="Speed"
              value={speed.toFixed(1)}
              unit="km/h"
              size="large"
              sparkData={speedHistory}
              sparkColor={colors.electricBlue}
              accentColor={colors.electricBlue}
              icon={<MaterialCommunityIcons name="speedometer" size={16} color={colors.electricBlue} />}
            />
          </View>
          <View style={styles.bentoB}>
            <RiskIndicator level={riskLevel} score={riskScore} details={latest?.riskDetails ?? "Monitoring…"} />
          </View>
        </View>

        <SectionHeader title="LoRa Signal" />
        <View style={styles.padRow}>
          <RssiRadar rssi={rssi} snr={snr} nodeCount={nodes.length} />
        </View>

        {nodes.length > 0 && (
          <>
            <SectionHeader title="V2V Network Hub" count={nodes.length} />
            <FlatList
              horizontal
              data={nodes}
              keyExtractor={(n) => n.id}
              renderItem={({ item, index }) => (
                <VehicleNodeCard
                  node={item}
                  speedHistory={nodeSpeedHistories[item.id] ?? []}
                  distance={nodeDistances[item.id] ?? 0}
                  index={index}
                />
              )}
              contentContainerStyle={styles.nodeStrip}
              showsHorizontalScrollIndicator={false}
              style={styles.nodeList}
            />
          </>
        )}

        <SectionHeader title="Orientation" />
        <View style={styles.uniformGrid}>
          <TelemetryTile
            label="Yaw"
            value={((yaw * 180) / Math.PI).toFixed(1)}
            unit="°"
            accentColor="#3F51B5"
            icon={<MaterialCommunityIcons name="rotate-3d-variant" size={14} color="#3F51B5" />}
          />
          <TelemetryTile
            label="Pitch"
            value={((pitch * 180) / Math.PI).toFixed(1)}
            unit="°"
            accentColor="#5C6BC0"
            icon={<MaterialCommunityIcons name="axis-z-rotate-counterclockwise" size={14} color="#5C6BC0" />}
          />
          <TelemetryTile
            label="Roll"
            value={((roll * 180) / Math.PI).toFixed(1)}
            unit="°"
            accentColor="#7986CB"
            icon={<MaterialCommunityIcons name="rotate-right" size={14} color="#7986CB" />}
          />
        </View>

        <SectionHeader title="Accelerometer" />
        <View style={styles.uniformGrid}>
          <TelemetryTile
            label="Accel X"
            value={ax.toFixed(2)}
            unit="m/s²"
            accentColor="#E53935"
            icon={<MaterialCommunityIcons name="axis-x-arrow" size={14} color="#E53935" />}
          />
          <TelemetryTile
            label="Accel Y"
            value={ay.toFixed(2)}
            unit="m/s²"
            accentColor="#F57C00"
            icon={<MaterialCommunityIcons name="axis-y-arrow" size={14} color="#F57C00" />}
          />
          <TelemetryTile
            label="Accel Z"
            value={az.toFixed(2)}
            unit="m/s²"
            accentColor="#4CAF50"
            icon={<MaterialCommunityIcons name="axis-z-arrow" size={14} color="#4CAF50" />}
          />
        </View>

        <SectionHeader title="GPS Position" />
        <View style={[styles.uniformGrid, { paddingBottom: 0 }]}>
          <TelemetryTile
            label="Latitude"
            value={lat.toFixed(5)}
            unit="°N"
            accentColor="#F57C00"
            icon={<MaterialCommunityIcons name="latitude" size={14} color="#F57C00" />}
          />
          <TelemetryTile
            label="Longitude"
            value={Math.abs(lon).toFixed(5)}
            unit="°W"
            accentColor="#F57C00"
            icon={<MaterialCommunityIcons name="longitude" size={14} color="#F57C00" />}
          />
        </View>

        <SectionHeader title="Live Map" />
        <View style={styles.padRow}>
          {latest?.gps ? (
            <LiveMap hostPosition={latest.gps} loraNodes={nodes} riskColor={riskColor} />
          ) : null}
        </View>
      </ScrollView>

      <AlertOverlay />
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
  headerLeft: { gap: 3 },
  titleRow: { flexDirection: "row", alignItems: "center" },
  titlePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  titleDot: { width: 6, height: 6, borderRadius: 3 },
  riskLabel: { fontSize: 10, letterSpacing: 1 },
  headerTitle: { fontSize: 22, letterSpacing: 2, marginTop: 2 },
  headerSub: { fontSize: 11, letterSpacing: 0.3 },
  scroll: { paddingTop: 16, gap: 12 },
  vehicleCard: {
    marginHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  vehicleTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    paddingBottom: 4,
  },
  tag: { fontSize: 10, letterSpacing: 1, textTransform: "uppercase", fontFamily: "Inter_500Medium" },
  eulerRow: { flexDirection: "row", gap: 6 },
  eulerPill: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, borderWidth: 1, alignItems: "center" },
  eulerKey: { fontSize: 8, letterSpacing: 0.5, fontFamily: "Inter_400Regular" },
  eulerVal: { fontSize: 12 },
  vehicleCenter: { alignItems: "center", paddingVertical: 16 },
  bentoRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
    alignItems: "stretch",
  },
  bentoA: { flex: 1.25 },
  bentoB: { flex: 1 },
  padRow: { paddingHorizontal: 16 },
  nodeList: { flexGrow: 0 },
  nodeStrip: { paddingHorizontal: 16, paddingBottom: 4 },
  uniformGrid: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
  },
});

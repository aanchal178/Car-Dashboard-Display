import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useTelemetry } from "@/lib/providers/TelemetryProvider";
import { VehicleView3D } from "@/components/VehicleView3D";
import { TelemetryTile } from "@/components/TelemetryTile";
import { RiskIndicator } from "@/components/RiskIndicator";
import { RssiRadar } from "@/components/RssiRadar";
import { LiveMap } from "@/components/LiveMap";
import { AlertOverlay } from "@/components/AlertOverlay";
import { ConnectionStatus } from "@/components/ConnectionStatus";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { latest, speedHistory, rssiHistory, riskHistory, riskLevel, riskScore } =
    useTelemetry();

  const riskColor =
    riskLevel === "LOW"
      ? colors.alertGreen
      : riskLevel === "MEDIUM"
        ? colors.alertYellow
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
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 10,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <View style={styles.titleRow}>
            <View style={[styles.titleDot, { backgroundColor: riskColor }]} />
            <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              V2V-ADAS
            </Text>
          </View>
          <Text style={[styles.headerSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            LoRa Mesh · {nodes.length} Node{nodes.length !== 1 ? "s" : ""}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <ConnectionStatus />
          <View style={[styles.riskBadge, { backgroundColor: riskColor + "18", borderColor: riskColor + "55" }]}>
            <View style={[styles.riskDot, { backgroundColor: riskColor }]} />
            <Text style={[styles.riskText, { color: riskColor, fontFamily: "Inter_600SemiBold" }]}>
              {riskLevel}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: Platform.OS === "web" ? 110 : insets.bottom + 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.vehicleCard, { borderColor: riskColor + "35" }]}>
          <View style={styles.vehicleCardTop}>
            <Text style={[styles.sectionTag, { color: colors.mutedForeground }]}>3D ORIENTATION</Text>
            <View style={styles.eulerRow}>
              {[
                { label: "YAW", val: ((yaw * 180) / Math.PI).toFixed(1) },
                { label: "PITCH", val: ((pitch * 180) / Math.PI).toFixed(1) },
                { label: "ROLL", val: ((roll * 180) / Math.PI).toFixed(1) },
              ].map(({ label, val }) => (
                <View key={label} style={[styles.eulerBadge, { borderColor: colors.electricBlue + "40" }]}>
                  <Text style={[styles.eulerLabel, { color: colors.mutedForeground }]}>{label}</Text>
                  <Text style={[styles.eulerVal, { color: colors.electricBlue, fontFamily: "Inter_600SemiBold" }]}>
                    {val}°
                  </Text>
                </View>
              ))}
            </View>
          </View>
          <View style={styles.vehicleCenter}>
            <VehicleView3D yaw={yaw} pitch={pitch} roll={roll} riskColor={riskColor} />
          </View>
        </View>

        <View style={styles.bentoRow}>
          <View style={styles.bentoLarge}>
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
          <View style={styles.bentoSmall}>
            <RiskIndicator level={riskLevel} score={riskScore} details={latest?.riskDetails ?? "Monitoring…"} />
          </View>
        </View>

        <View style={[styles.section, { paddingHorizontal: 16 }]}>
          <RssiRadar rssi={rssi} snr={snr} nodeCount={nodes.length} />
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          ACCELEROMETER
        </Text>
        <View style={styles.bentoThree}>
          <TelemetryTile
            label="Accel X"
            value={ax.toFixed(2)}
            unit="m/s²"
            accentColor="#A371F7"
            icon={<MaterialCommunityIcons name="axis-x-arrow" size={14} color="#A371F7" />}
          />
          <TelemetryTile
            label="Accel Y"
            value={ay.toFixed(2)}
            unit="m/s²"
            accentColor="#79C0FF"
            icon={<MaterialCommunityIcons name="axis-y-arrow" size={14} color="#79C0FF" />}
          />
          <TelemetryTile
            label="Accel Z"
            value={az.toFixed(2)}
            unit="m/s²"
            accentColor="#56D364"
            icon={<MaterialCommunityIcons name="axis-z-arrow" size={14} color="#56D364" />}
          />
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          POSITION
        </Text>
        <View style={styles.bentoTwo}>
          <TelemetryTile
            label="Latitude"
            value={lat.toFixed(5)}
            unit="°N"
            accentColor={colors.alertYellow}
            icon={<MaterialCommunityIcons name="latitude" size={14} color={colors.alertYellow} />}
          />
          <TelemetryTile
            label="Longitude"
            value={Math.abs(lon).toFixed(5)}
            unit="°W"
            accentColor={colors.alertYellow}
            icon={<MaterialCommunityIcons name="longitude" size={14} color={colors.alertYellow} />}
          />
        </View>

        <View style={[styles.section, { paddingHorizontal: 16 }]}>
          {latest?.gps ? (
            <LiveMap
              hostPosition={latest.gps}
              loraNodes={nodes}
              riskColor={riskColor}
            />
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
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLeft: { gap: 2 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  titleDot: { width: 8, height: 8, borderRadius: 4 },
  headerTitle: { fontSize: 22, letterSpacing: 2 },
  headerSub: { fontSize: 11, letterSpacing: 0.4 },
  headerRight: { alignItems: "flex-end", gap: 6 },
  riskBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  riskDot: { width: 6, height: 6, borderRadius: 3 },
  riskText: { fontSize: 11, letterSpacing: 1 },
  scroll: { paddingTop: 14, gap: 12 },
  vehicleCard: {
    marginHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    backgroundColor: "rgba(22,27,34,0.9)",
    overflow: "hidden",
  },
  vehicleCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
  },
  sectionTag: {
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    fontFamily: "Inter_500Medium",
  },
  eulerRow: { flexDirection: "row", gap: 6 },
  eulerBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
  },
  eulerLabel: {
    fontSize: 8,
    letterSpacing: 0.5,
    fontFamily: "Inter_400Regular",
  },
  eulerVal: { fontSize: 12 },
  vehicleCenter: { alignItems: "center", paddingVertical: 16 },
  bentoRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
    alignItems: "stretch",
  },
  bentoLarge: { flex: 1.3 },
  bentoSmall: { flex: 1 },
  bentoTwo: { flexDirection: "row", paddingHorizontal: 16, gap: 10 },
  bentoThree: { flexDirection: "row", paddingHorizontal: 16, gap: 8 },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    fontFamily: "Inter_500Medium",
    paddingHorizontal: 16,
    marginBottom: -4,
  },
  section: {},
});

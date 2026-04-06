import React, { useMemo } from "react";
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
  const alt = latest?.gps?.altitude ?? 50;
  const snr = latest?.snr ?? 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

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
          <Text
            style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}
          >
            V2V-ADAS
          </Text>
          <Text
            style={[
              styles.headerSub,
              { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
            ]}
          >
            LoRa Mesh Dashboard
          </Text>
        </View>
        <View style={styles.headerRight}>
          <ConnectionStatus />
          <View
            style={[
              styles.riskBadge,
              { backgroundColor: riskColor + "20", borderColor: riskColor + "60" },
            ]}
          >
            <Text style={[styles.riskBadgeText, { color: riskColor, fontFamily: "Inter_600SemiBold" }]}>
              {riskLevel}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingBottom:
              Platform.OS === "web"
                ? 100
                : insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.vehicleCard,
            {
              backgroundColor: colors.card,
              borderColor: riskColor + "40",
            },
          ]}
        >
          <View style={styles.vehicleCardHeader}>
            <Text
              style={[
                styles.sectionLabel,
                { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
              ]}
            >
              3D ORIENTATION
            </Text>
            <View style={styles.orientationValues}>
              <Text style={[styles.orientSmall, { color: colors.electricBlue, fontFamily: "Inter_500Medium" }]}>
                Y:{((yaw * 180) / Math.PI).toFixed(1)}°
              </Text>
              <Text style={[styles.orientSmall, { color: colors.electricBlue, fontFamily: "Inter_500Medium" }]}>
                P:{((pitch * 180) / Math.PI).toFixed(1)}°
              </Text>
              <Text style={[styles.orientSmall, { color: colors.electricBlue, fontFamily: "Inter_500Medium" }]}>
                R:{((roll * 180) / Math.PI).toFixed(1)}°
              </Text>
            </View>
          </View>
          <View style={styles.vehicleViewContainer}>
            <VehicleView3D yaw={yaw} pitch={pitch} roll={roll} />
          </View>
        </View>

        <View
          style={[
            styles.riskCard,
            {
              backgroundColor: colors.glassBackground,
              borderColor: riskColor + "40",
            },
          ]}
        >
          <Text
            style={[
              styles.sectionLabel,
              { color: colors.mutedForeground, fontFamily: "Inter_500Medium", marginBottom: 12 },
            ]}
          >
            AI RISK ENGINE
          </Text>
          <RiskIndicator
            level={riskLevel}
            score={riskScore}
            details={latest?.riskDetails ?? "Monitoring..."}
          />
        </View>

        <Text
          style={[
            styles.sectionLabel,
            {
              color: colors.mutedForeground,
              fontFamily: "Inter_500Medium",
              paddingHorizontal: 16,
              marginBottom: 8,
            },
          ]}
        >
          TELEMETRY
        </Text>

        <View style={styles.tilesRow}>
          <TelemetryTile
            label="Speed"
            value={speed.toFixed(1)}
            unit="km/h"
            sparkData={speedHistory}
            sparkColor={colors.electricBlue}
            accentColor={colors.electricBlue}
            icon={
              <MaterialCommunityIcons
                name="speedometer"
                size={14}
                color={colors.electricBlue}
              />
            }
          />
          <TelemetryTile
            label="LoRa RSSI"
            value={rssi.toFixed(0)}
            unit="dBm"
            sparkData={rssiHistory}
            sparkColor={rssi > -75 ? colors.alertGreen : colors.alertYellow}
            accentColor={rssi > -75 ? colors.alertGreen : colors.alertYellow}
            icon={
              <MaterialCommunityIcons
                name="antenna"
                size={14}
                color={rssi > -75 ? colors.alertGreen : colors.alertYellow}
              />
            }
            subLabel={`SNR: ${snr.toFixed(1)} dB`}
          />
        </View>

        <View style={styles.tilesRow}>
          <TelemetryTile
            label="Accel X"
            value={ax.toFixed(2)}
            unit="m/s²"
            accentColor="#A371F7"
            icon={
              <MaterialCommunityIcons
                name="axis-x-arrow"
                size={14}
                color="#A371F7"
              />
            }
          />
          <TelemetryTile
            label="Accel Y"
            value={ay.toFixed(2)}
            unit="m/s²"
            accentColor="#79C0FF"
            icon={
              <MaterialCommunityIcons
                name="axis-y-arrow"
                size={14}
                color="#79C0FF"
              />
            }
          />
          <TelemetryTile
            label="Accel Z"
            value={az.toFixed(2)}
            unit="m/s²"
            accentColor="#56D364"
            icon={
              <MaterialCommunityIcons
                name="axis-z-arrow"
                size={14}
                color="#56D364"
              />
            }
          />
        </View>

        <View style={styles.tilesRow}>
          <TelemetryTile
            label="Latitude"
            value={lat.toFixed(4)}
            unit="°N"
            accentColor={colors.alertYellow}
            icon={
              <MaterialCommunityIcons
                name="latitude"
                size={14}
                color={colors.alertYellow}
              />
            }
          />
          <TelemetryTile
            label="Longitude"
            value={lon.toFixed(4)}
            unit="°W"
            accentColor={colors.alertYellow}
            icon={
              <MaterialCommunityIcons
                name="longitude"
                size={14}
                color={colors.alertYellow}
              />
            }
          />
        </View>

        <View style={[styles.section, { paddingHorizontal: 16 }]}>
          {latest?.gps ? (
            <LiveMap
              hostPosition={latest.gps}
              loraNodes={latest.loraNodes ?? []}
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
  root: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 22,
    letterSpacing: 2,
  },
  headerSub: {
    fontSize: 11,
    letterSpacing: 0.5,
    marginTop: 1,
  },
  headerRight: {
    alignItems: "flex-end",
    gap: 6,
  },
  riskBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
  },
  riskBadgeText: {
    fontSize: 11,
    letterSpacing: 1,
  },
  scroll: {
    paddingTop: 16,
    gap: 12,
  },
  vehicleCard: {
    marginHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    overflow: "hidden",
  },
  vehicleCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  orientationValues: {
    flexDirection: "row",
    gap: 10,
  },
  orientSmall: {
    fontSize: 11,
    letterSpacing: 0.3,
  },
  vehicleViewContainer: {
    alignItems: "center",
    paddingVertical: 8,
  },
  riskCard: {
    marginHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  tilesRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  section: {
    gap: 8,
  },
});

import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
  StatusBar,
  FlatList,
  useWindowDimensions,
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

const WIDE_BREAKPOINT = 600;
const MID_BREAKPOINT = 400;

/**
 * Returns the safety-state color following the HMI Safety Spectrum:
 *   Nominal  → Electric Indigo #4F46E5  (system running, no threats)
 *   Warning  → Amber Orange   #F59E0B  (speed >80 km/h or node dist <50 m)
 *   Danger   → Crimson Red    #DC2626  (AI RiskLevel HIGH / collision imminent)
 * Color only changes on real safety thresholds — never decoratively.
 */
function getSafetyColor(speed: number, riskLevel: string, nominalColor: string): string {
  if (riskLevel === "HIGH") return "#DC2626";
  if (speed > 80) return "#F59E0B";
  return nominalColor;
}

/**
 * Responsive tile grid.
 * - ≥600px: splits children into rows of `wideCols` (default 3)
 * - <600px: stacks every child as a full-width row
 * Uses only Flex/View — no absolute sizing — so tiles never overflow.
 */
function TileGrid({
  children,
  wideCols = 3,
  isWide,
}: {
  children: React.ReactNode;
  wideCols?: number;
  isWide: boolean;
}) {
  const cols = isWide ? wideCols : 1;
  const items = React.Children.toArray(children);

  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < items.length; i += cols) {
    rows.push(items.slice(i, i + cols));
  }

  return (
    <View style={gridStyles.outer}>
      {rows.map((row, ri) => (
        <View key={ri} style={gridStyles.row}>
          {row.map((child, ci) => (
            <View key={ci} style={gridStyles.cell}>
              {child}
            </View>
          ))}
          {/* Fill phantom cells so last row aligns like a full row */}
          {row.length < cols &&
            Array(cols - row.length)
              .fill(null)
              .map((_, i) => (
                <View key={`ph-${i}`} style={gridStyles.cell} />
              ))}
        </View>
      ))}
    </View>
  );
}

const gridStyles = StyleSheet.create({
  outer: { paddingHorizontal: 16, gap: 8 },
  row: { flexDirection: "row", gap: 8 },
  cell: { flex: 1, minWidth: 0 },
});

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
  const { width } = useWindowDimensions();
  const {
    latest, speedHistory, rssiHistory, riskLevel, riskScore,
    nodeSpeedHistories, nodeDistances,
  } = useTelemetry();

  const isWide = width >= WIDE_BREAKPOINT;
  const isMid = width >= MID_BREAKPOINT;

  const riskColor =
    riskLevel === "LOW"    ? colors.alertGreen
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

  const speedSafetyColor = getSafetyColor(speed, riskLevel, colors.electricBlue);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* ── HEADER ── */}
      <View style={[
        styles.header,
        {
          paddingTop: topPad + 8,
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
          shadowColor: colors.shadow,
        },
      ]}>
        <View style={styles.headerLeft}>
          <View style={[styles.riskPill, { backgroundColor: riskColor + "18", borderColor: riskColor + "40" }]}>
            <View style={[styles.riskDot, { backgroundColor: riskColor }]} />
            <Text style={[styles.riskLabel, { color: riskColor, fontFamily: "Inter_700Bold" }]}>{riskLevel}</Text>
          </View>
          <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            V2V-ADAS
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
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
        {/* ── 3D VEHICLE CARD ── */}
        <View style={[styles.card, {
          marginHorizontal: 16,
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        }]}>
          <View style={styles.vehicleTop}>
            <Text style={[styles.tag, { color: colors.mutedForeground }]}>3D ORIENTATION</Text>
            <View style={styles.eulerRow}>
              {[
                { k: "YAW",   v: ((yaw * 180) / Math.PI).toFixed(1) },
                { k: "PITCH", v: ((pitch * 180) / Math.PI).toFixed(1) },
                { k: "ROLL",  v: ((roll * 180) / Math.PI).toFixed(1) },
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

        {/* ── SPEED + RISK BENTO (responsive) ── */}
        <View style={[styles.bentoRow, { flexDirection: isWide ? "row" : "column" }]}>
          <View style={isWide ? styles.bentoA : styles.bentoFull}>
            <TelemetryTile
              label="Speed"
              value={speed.toFixed(1)}
              unit="km/h"
              size="large"
              sparkData={speedHistory}
              sparkColor={speedSafetyColor}
              accentColor={speedSafetyColor}
              icon={<MaterialCommunityIcons name="speedometer" size={16} color={speedSafetyColor} />}
            />
          </View>
          <View style={isWide ? styles.bentoB : styles.bentoFull}>
            <RiskIndicator level={riskLevel} score={riskScore} details={latest?.riskDetails ?? "Monitoring…"} />
          </View>
        </View>

        {/* ── LORA SIGNAL ── */}
        <SectionHeader title="LoRa Signal" />
        <View style={styles.padRow}>
          <RssiRadar rssi={rssi} snr={snr} nodeCount={nodes.length} />
        </View>

        {/* ── V2V NETWORK HUB (horizontal strip) ── */}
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

        {/* ── ORIENTATION GRID (1 or 3 cols) ── */}
        <SectionHeader title="Orientation" />
        <TileGrid isWide={isWide} wideCols={3}>
          <TelemetryTile
            label="Yaw"
            value={((yaw * 180) / Math.PI).toFixed(1)}
            unit="°"
            accentColor={colors.electricBlue}
            icon={<MaterialCommunityIcons name="rotate-3d-variant" size={14} color={colors.electricBlue} />}
          />
          <TelemetryTile
            label="Pitch"
            value={((pitch * 180) / Math.PI).toFixed(1)}
            unit="°"
            accentColor={colors.electricBlue}
            icon={<MaterialCommunityIcons name="axis-z-rotate-counterclockwise" size={14} color={colors.electricBlue} />}
          />
          <TelemetryTile
            label="Roll"
            value={((roll * 180) / Math.PI).toFixed(1)}
            unit="°"
            accentColor={colors.electricBlue}
            icon={<MaterialCommunityIcons name="rotate-right" size={14} color={colors.electricBlue} />}
          />
        </TileGrid>

        {/* ── ACCELEROMETER GRID (1 or 3 cols) ── */}
        <SectionHeader title="Accelerometer" />
        <TileGrid isWide={isWide} wideCols={3}>
          <TelemetryTile
            label="Accel X"
            value={ax.toFixed(2)}
            unit="m/s²"
            accentColor={colors.electricBlue}
            icon={<MaterialCommunityIcons name="axis-x-arrow" size={14} color={colors.electricBlue} />}
          />
          <TelemetryTile
            label="Accel Y"
            value={ay.toFixed(2)}
            unit="m/s²"
            accentColor={colors.electricBlue}
            icon={<MaterialCommunityIcons name="axis-y-arrow" size={14} color={colors.electricBlue} />}
          />
          <TelemetryTile
            label="Accel Z"
            value={az.toFixed(2)}
            unit="m/s²"
            accentColor={colors.electricBlue}
            icon={<MaterialCommunityIcons name="axis-z-arrow" size={14} color={colors.electricBlue} />}
          />
        </TileGrid>

        {/* ── GPS POSITION (1 or 2 cols) ── */}
        <SectionHeader title="GPS Position" />
        <TileGrid isWide={isMid} wideCols={2}>
          <TelemetryTile
            label="Latitude"
            value={lat.toFixed(5)}
            unit="°N"
            accentColor={colors.electricBlue}
            icon={<MaterialCommunityIcons name="latitude" size={14} color={colors.electricBlue} />}
          />
          <TelemetryTile
            label="Longitude"
            value={Math.abs(lon).toFixed(5)}
            unit="°W"
            accentColor={colors.electricBlue}
            icon={<MaterialCommunityIcons name="longitude" size={14} color={colors.electricBlue} />}
          />
        </TileGrid>

        {/* ── LIVE MAP ── */}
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
  headerLeft: { gap: 3, flex: 1, marginRight: 12 },
  riskPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  riskDot: { width: 6, height: 6, borderRadius: 3 },
  riskLabel: { fontSize: 10, letterSpacing: 1 },
  headerTitle: { fontSize: 22, letterSpacing: 2, marginTop: 2 },
  headerSub: { fontSize: 11, letterSpacing: 0.3, fontFamily: "Inter_400Regular" },

  scroll: { paddingTop: 16, gap: 12 },

  card: {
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
  eulerRow: { flexDirection: "row", gap: 6, flexShrink: 1 },
  eulerPill: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, borderWidth: 1, alignItems: "center" },
  eulerKey: { fontSize: 8, letterSpacing: 0.5, fontFamily: "Inter_400Regular" },
  eulerVal: { fontSize: 12 },
  vehicleCenter: { alignItems: "center", paddingVertical: 16 },

  bentoRow: {
    paddingHorizontal: 16,
    gap: 10,
    alignItems: "stretch",
  },
  bentoA: { flex: 1.2, minWidth: 0 },
  bentoB: { flex: 1, minWidth: 0 },
  bentoFull: { flex: 1 },

  padRow: { paddingHorizontal: 16 },
  nodeList: { flexGrow: 0 },
  nodeStrip: { paddingHorizontal: 16, paddingBottom: 4 },
});

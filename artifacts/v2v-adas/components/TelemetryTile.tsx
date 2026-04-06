import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  useEffect as useReanimatedEffect,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { Sparkline } from "./Sparkline";

interface TelemetryTileProps {
  label: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  sparkData?: { value: number }[];
  sparkColor?: string;
  accentColor?: string;
  subLabel?: string;
}

export function TelemetryTile({
  label,
  value,
  unit,
  icon,
  sparkData,
  sparkColor,
  accentColor,
  subLabel,
}: TelemetryTileProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const accent = accentColor || colors.electricBlue;

  return (
    <Animated.View
      style={[
        styles.tile,
        animStyle,
        {
          backgroundColor: colors.glassBackground,
          borderColor: accent + "40",
        },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: accent + "20" }]}>
          {icon}
        </View>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          {label}
        </Text>
      </View>

      <View style={styles.valueRow}>
        <Text
          style={[styles.value, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {value}
        </Text>
        <Text style={[styles.unit, { color: accent }]}>{unit}</Text>
      </View>

      {subLabel ? (
        <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>
          {subLabel}
        </Text>
      ) : null}

      {sparkData && sparkData.length >= 2 ? (
        <View style={styles.sparkContainer}>
          <Sparkline
            data={sparkData}
            color={sparkColor || accent}
            width={90}
            height={28}
          />
        </View>
      ) : null}

      <View style={[styles.accentBar, { backgroundColor: accent }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    flex: 1,
    minWidth: 130,
    overflow: "hidden",
    position: "relative",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginBottom: 2,
  },
  value: {
    fontSize: 22,
    lineHeight: 26,
  },
  unit: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  subLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginBottom: 4,
  },
  sparkContainer: {
    marginTop: 6,
  },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
});

import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  Easing,
  interpolateColor,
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
  size?: "normal" | "large";
}

/**
 * Maps a safety-state hex color to a normalized animation progress [0..1].
 * 0 = Nominal (Electric Indigo)
 * 0.5 = Warning (Amber)
 * 1 = Danger (Crimson)
 * Any other color (e.g. alertGreen) maps to 0 (treated as nominal quiet state).
 */
function safetyProgress(color: string): number {
  const c = color.toUpperCase();
  if (c === "#DC2626" || c === "#E53935" || c === "#EF4444") return 1;
  if (c === "#F59E0B" || c === "#F57C00" || c === "#FB923C") return 0.5;
  return 0;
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
  size = "normal",
}: TelemetryTileProps) {
  const colors = useColors();
  const prevValue = useRef(value);
  const accent = accentColor || colors.electricBlue;

  const valueScale = useSharedValue(1);
  const colorProgress = useSharedValue(safetyProgress(accent));

  useEffect(() => {
    if (prevValue.current !== value) {
      prevValue.current = value;
      valueScale.value = withSequence(
        withSpring(1.08, { damping: 8, stiffness: 400 }),
        withSpring(1, { damping: 12, stiffness: 200 })
      );
    }
  }, [value]);

  useEffect(() => {
    colorProgress.value = withTiming(safetyProgress(accent), {
      duration: 500,
      easing: Easing.inOut(Easing.ease),
    });
  }, [accent]);

  const isLarge = size === "large";

  const valueAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: valueScale.value }],
  }));

  const statusBarStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      colorProgress.value,
      [0, 0.5, 1],
      ["#4F46E5", "#F59E0B", "#DC2626"]
    ),
  }));

  return (
    <View
      style={[
        styles.tile,
        isLarge && styles.tileLarge,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
      ]}
    >
      {/* 4px animated top status bar — only this element changes color */}
      <Animated.View style={[styles.statusBar, statusBarStyle]} />

      <View style={styles.header}>
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: accent + "16", borderColor: accent + "28" },
          ]}
        >
          {icon}
        </View>
        <Text
          style={[styles.label, { color: colors.mutedForeground }]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>

      <View style={styles.valueRow}>
        <Animated.Text
          style={[
            styles.value,
            valueAnimStyle,
            {
              color: colors.foreground,
              fontFamily: "Inter_700Bold",
              fontVariant: ["tabular-nums"],
              fontSize: isLarge ? 32 : 22,
            },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {value}
        </Animated.Text>
        <Text style={[styles.unit, { color: accent, fontSize: isLarge ? 13 : 11 }]}>
          {unit}
        </Text>
      </View>

      {subLabel ? (
        <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>
          {subLabel}
        </Text>
      ) : null}

      {sparkData && sparkData.length >= 2 ? (
        <View style={styles.sparkWrap}>
          <Sparkline
            data={sparkData}
            color={sparkColor || accent}
            width={isLarge ? 120 : 90}
            height={isLarge ? 34 : 26}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    paddingTop: 18,
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    position: "relative",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  tileLarge: { minWidth: 0 },
  statusBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
    marginBottom: 3,
  },
  value: { lineHeight: 28 },
  unit: {
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.3,
    marginBottom: 1,
  },
  subLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginBottom: 4,
  },
  sparkWrap: { marginTop: 6 },
});

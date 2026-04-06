import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  Easing,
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
  const valueScale = useSharedValue(1);
  const highlightOpacity = useSharedValue(0);

  useEffect(() => {
    if (prevValue.current !== value) {
      prevValue.current = value;
      valueScale.value = withSequence(
        withSpring(1.1, { damping: 8, stiffness: 400 }),
        withSpring(1, { damping: 12, stiffness: 200 })
      );
      highlightOpacity.value = withSequence(
        withTiming(1, { duration: 60, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) })
      );
    }
  }, [value]);

  const accent = accentColor || colors.electricBlue;
  const isLarge = size === "large";

  const valueAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: valueScale.value }],
  }));

  const highlightStyle = useAnimatedStyle(() => ({
    opacity: highlightOpacity.value,
  }));

  return (
    <View style={[
      styles.tile,
      isLarge && styles.tileLarge,
      {
        backgroundColor: colors.card,
        borderColor: colors.border,
        shadowColor: colors.shadow,
      },
    ]}>
      <View style={[styles.accentBar, { backgroundColor: accent }]} />
      <View style={[styles.cornerMark, { borderColor: accent + "70" }]} />

      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: accent, borderRadius: 16 }, highlightStyle]} pointerEvents="none" />

      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: accent + "18", borderColor: accent + "30" }]}>
          {icon}
        </View>
        <Text style={[styles.label, { color: colors.mutedForeground }]} numberOfLines={1}>
          {label}
        </Text>
      </View>

      <View style={styles.valueRow}>
        <Animated.Text
          style={[styles.value, valueAnimStyle, {
            color: colors.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: isLarge ? 32 : 22,
          }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {value}
        </Animated.Text>
        <Text style={[styles.unit, { color: accent, fontSize: isLarge ? 13 : 11 }]}>{unit}</Text>
      </View>

      {subLabel ? (
        <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>{subLabel}</Text>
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
    flex: 1,
    minWidth: 120,
    overflow: "hidden",
    position: "relative",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  tileLarge: { minWidth: 160 },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  cornerMark: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderTopRightRadius: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
    marginLeft: 6,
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
    marginLeft: 6,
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
    marginLeft: 6,
  },
  sparkWrap: { marginTop: 6, marginLeft: 6 },
});

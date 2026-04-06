import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { BlurView } from "expo-blur";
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
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  const valueScale = useSharedValue(1);

  useEffect(() => {
    if (prevValue.current !== value) {
      prevValue.current = value;
      valueScale.value = withSequence(
        withSpring(1.12, { damping: 10, stiffness: 300 }),
        withSpring(1, { damping: 12, stiffness: 200 })
      );
      glowOpacity.value = withSequence(
        withTiming(1, { duration: 80, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) })
      );
    }
  }, [value]);

  const accent = accentColor || colors.electricBlue;
  const isLarge = size === "large";

  const valueAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: valueScale.value }],
  }));

  const glowAnimStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const tileContent = (
    <View style={styles.inner}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: accent + "25", borderColor: accent + "40" }]}>
          {icon}
        </View>
        <Text style={[styles.label, { color: colors.mutedForeground }]} numberOfLines={1}>
          {label}
        </Text>
      </View>

      <View style={styles.valueArea}>
        <Animated.Text
          style={[
            styles.value,
            valueAnimStyle,
            {
              color: colors.foreground,
              fontFamily: "Inter_700Bold",
              fontSize: isLarge ? 34 : 24,
              shadowColor: accent,
              shadowOpacity: 0.8,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 0 },
            },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {value}
        </Animated.Text>
        <Text style={[styles.unit, { color: accent, fontSize: isLarge ? 14 : 11 }]}>{unit}</Text>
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
            height={isLarge ? 36 : 28}
          />
        </View>
      ) : null}

      <Animated.View
        style={[styles.glowOverlay, glowAnimStyle, { backgroundColor: accent + "18" }]}
        pointerEvents="none"
      />
      <View style={[styles.accentBar, { backgroundColor: accent }]} />
      <View style={[styles.cornerAccent, { borderColor: accent + "60" }]} />
    </View>
  );

  if (Platform.OS !== "web") {
    return (
      <View
        style={[
          styles.tile,
          isLarge && styles.tileLarge,
          { borderColor: accent + "35", overflow: "hidden", borderRadius: 18 },
        ]}
      >
        <BlurView intensity={18} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(13,17,23,0.55)" }]} />
        {tileContent}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.tile,
        isLarge && styles.tileLarge,
        { borderColor: accent + "35", backgroundColor: "rgba(22,27,34,0.88)" },
      ]}
    >
      {tileContent}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: 18,
    borderWidth: 1,
    flex: 1,
    minWidth: 120,
    position: "relative",
    overflow: "hidden",
  },
  tileLarge: {
    minWidth: 160,
  },
  inner: {
    padding: 14,
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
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
  valueArea: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
    marginBottom: 3,
  },
  value: {
    lineHeight: 32,
  },
  unit: {
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.3,
  },
  subLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  sparkWrap: {
    marginTop: 8,
  },
  glowOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 18,
  },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  cornerAccent: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 10,
    height: 10,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderTopRightRadius: 3,
  },
});

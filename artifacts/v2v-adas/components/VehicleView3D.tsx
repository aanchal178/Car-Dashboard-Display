import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface VehicleView3DProps {
  yaw: number;
  pitch: number;
  roll: number;
}

export function VehicleView3D({ yaw, pitch, roll }: VehicleView3DProps) {
  const colors = useColors();
  const animYaw = useSharedValue(0);
  const animPitch = useSharedValue(0);
  const animRoll = useSharedValue(0);

  useEffect(() => {
    animYaw.value = withSpring(yaw, { damping: 15, stiffness: 100 });
    animPitch.value = withSpring(pitch, { damping: 15, stiffness: 100 });
    animRoll.value = withSpring(roll, { damping: 15, stiffness: 100 });
  }, [yaw, pitch, roll]);

  const carBodyStyle = useAnimatedStyle(() => {
    const yawDeg = (animYaw.value * 180) / Math.PI;
    const pitchDeg = (animPitch.value * 180) / Math.PI;
    const rollDeg = (animRoll.value * 180) / Math.PI;

    return {
      transform: [
        { perspective: 600 },
        { rotateZ: `${rollDeg}deg` },
        { rotateX: `${pitchDeg * 0.4}deg` },
        { rotateY: `${yawDeg * 0.3}deg` },
      ],
    };
  });

  const glowStyle = useAnimatedStyle(() => {
    const riskOpacity = interpolate(
      Math.abs(animYaw.value) + Math.abs(animPitch.value),
      [0, 0.5],
      [0.3, 0.7]
    );
    return { opacity: riskOpacity };
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.glowOuter, glowStyle]}>
        <View
          style={[
            styles.glowInner,
            { backgroundColor: colors.electricBlue + "40" },
          ]}
        />
      </Animated.View>

      <Animated.View style={[styles.carContainer, carBodyStyle]}>
        <View style={styles.carWrapper}>
          <View style={[styles.carBody, { borderColor: colors.electricBlue }]}>
            <View
              style={[
                styles.carRoof,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            />
            <View
              style={[
                styles.carBodyMain,
                {
                  backgroundColor: colors.secondary,
                  borderColor: colors.electricBlue,
                },
              ]}
            >
              <View
                style={[
                  styles.windshield,
                  { backgroundColor: colors.electricBlue + "30" },
                ]}
              />
              <View
                style={[
                  styles.rearWindow,
                  { backgroundColor: colors.electricBlue + "30" },
                ]}
              />
            </View>
          </View>

          <View style={styles.wheelsRow}>
            <View
              style={[
                styles.wheel,
                {
                  backgroundColor: colors.muted,
                  borderColor: colors.electricBlue,
                },
              ]}
            />
            <View style={styles.axle} />
            <View
              style={[
                styles.wheel,
                {
                  backgroundColor: colors.muted,
                  borderColor: colors.electricBlue,
                },
              ]}
            />
          </View>

          <View style={styles.wheelsRow}>
            <View
              style={[
                styles.wheel,
                {
                  backgroundColor: colors.muted,
                  borderColor: colors.electricBlue,
                },
              ]}
            />
            <View style={styles.axle} />
            <View
              style={[
                styles.wheel,
                {
                  backgroundColor: colors.muted,
                  borderColor: colors.electricBlue,
                },
              ]}
            />
          </View>

          <View
            style={[
              styles.headlightLeft,
              { backgroundColor: colors.electricBlue + "CC" },
            ]}
          />
          <View
            style={[
              styles.headlightRight,
              { backgroundColor: colors.electricBlue + "CC" },
            ]}
          />
          <View
            style={[
              styles.taillightLeft,
              { backgroundColor: colors.alertRed + "CC" },
            ]}
          />
          <View
            style={[
              styles.taillightRight,
              { backgroundColor: colors.alertRed + "CC" },
            ]}
          />
        </View>
      </Animated.View>

      <View style={styles.shadowContainer}>
        <View
          style={[
            styles.shadow,
            { backgroundColor: colors.electricBlue + "20" },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 200,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
  },
  glowOuter: {
    position: "absolute",
    width: 220,
    height: 180,
    borderRadius: 90,
    alignItems: "center",
    justifyContent: "center",
  },
  glowInner: {
    width: 200,
    height: 160,
    borderRadius: 80,
  },
  carContainer: {
    width: 160,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  carWrapper: {
    width: 140,
    height: 90,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  carBody: {
    width: 140,
    alignItems: "center",
    borderRadius: 4,
    borderWidth: 1,
  },
  carRoof: {
    width: 90,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: -2,
  },
  carBodyMain: {
    width: 140,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
  },
  windshield: {
    width: 40,
    height: 24,
    borderRadius: 3,
  },
  rearWindow: {
    width: 36,
    height: 24,
    borderRadius: 3,
  },
  wheelsRow: {
    flexDirection: "row",
    width: 140,
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
    paddingHorizontal: 8,
  },
  wheel: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
  },
  axle: {
    flex: 1,
    height: 1,
    backgroundColor: "#30363D",
    marginHorizontal: 4,
  },
  headlightLeft: {
    position: "absolute",
    left: 2,
    top: 24,
    width: 10,
    height: 6,
    borderRadius: 3,
  },
  headlightRight: {
    position: "absolute",
    right: 2,
    top: 24,
    width: 10,
    height: 6,
    borderRadius: 3,
  },
  taillightLeft: {
    position: "absolute",
    left: 2,
    bottom: 24,
    width: 10,
    height: 6,
    borderRadius: 3,
  },
  taillightRight: {
    position: "absolute",
    right: 2,
    bottom: 24,
    width: 10,
    height: 6,
    borderRadius: 3,
  },
  shadowContainer: {
    position: "absolute",
    bottom: 0,
    width: 200,
    alignItems: "center",
  },
  shadow: {
    width: 120,
    height: 10,
    borderRadius: 50,
  },
});

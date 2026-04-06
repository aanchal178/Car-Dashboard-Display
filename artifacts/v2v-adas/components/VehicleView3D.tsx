import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
  Easing,
} from "react-native-reanimated";

interface VehicleView3DProps {
  yaw: number;
  pitch: number;
  roll: number;
  riskColor: string;
}

function GlowRing({
  delay,
  riskColor,
  size,
}: {
  delay: number;
  riskColor: string;
  size: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const startDelay = setTimeout(() => {
      progress.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 0 })
        ),
        -1
      );
    }, delay);
    return () => clearTimeout(startDelay);
  }, [delay]);

  const ringStyle = useAnimatedStyle(() => ({
    width: size + progress.value * 80,
    height: size + progress.value * 80,
    borderRadius: (size + progress.value * 80) / 2,
    opacity: interpolate(progress.value, [0, 0.2, 1], [0, 0.6, 0]),
    transform: [
      { translateX: -(progress.value * 40) },
      { translateY: -(progress.value * 40) },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.glowRing,
        ringStyle,
        { borderColor: riskColor },
      ]}
    />
  );
}

export function VehicleView3D({ yaw, pitch, roll, riskColor }: VehicleView3DProps) {
  const animYaw = useSharedValue(0);
  const animPitch = useSharedValue(0);
  const animRoll = useSharedValue(0);
  const breathe = useSharedValue(0.5);

  useEffect(() => {
    animYaw.value = withSpring(yaw, { damping: 12, stiffness: 80 });
    animPitch.value = withSpring(pitch, { damping: 12, stiffness: 80 });
    animRoll.value = withSpring(roll, { damping: 12, stiffness: 80 });
  }, [yaw, pitch, roll]);

  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.4, { duration: 2000, easing: Easing.inOut(Easing.sin) })
      ),
      -1
    );
  }, []);

  const carBodyStyle = useAnimatedStyle(() => {
    const yawDeg = (animYaw.value * 180) / Math.PI;
    const pitchDeg = (animPitch.value * 180) / Math.PI;
    const rollDeg = (animRoll.value * 180) / Math.PI;
    return {
      transform: [
        { perspective: 800 },
        { rotateZ: `${rollDeg}deg` },
        { rotateX: `${pitchDeg * 0.5}deg` },
        { rotateY: `${yawDeg * 0.35}deg` },
      ],
    };
  });

  const coreGlowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(breathe.value, [0.4, 1], [0.25, 0.55]),
    transform: [
      { scale: interpolate(breathe.value, [0.4, 1], [0.9, 1.1]) },
    ],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.glowContainer}>
        <GlowRing delay={0} riskColor={riskColor} size={100} />
        <GlowRing delay={700} riskColor={riskColor} size={100} />
        <GlowRing delay={1400} riskColor={riskColor} size={100} />

        <Animated.View
          style={[
            styles.coreGlow,
            coreGlowStyle,
            { backgroundColor: riskColor },
          ]}
        />
      </View>

      <Animated.View style={[styles.carContainer, carBodyStyle]}>
        <View style={styles.carWrapper}>
          <View style={[styles.carTopDown, { borderColor: riskColor + "80" }]}>
            <View style={[styles.carHood, { backgroundColor: "#1C2128", borderColor: riskColor + "60" }]} />

            <View style={[styles.carCabin, { backgroundColor: "#21262D", borderColor: riskColor + "80" }]}>
              <View style={[styles.windshieldFront, { backgroundColor: riskColor + "30", borderColor: riskColor + "50" }]} />
              <View style={styles.cabinMid} />
              <View style={[styles.windshieldRear, { backgroundColor: riskColor + "20", borderColor: riskColor + "40" }]} />
            </View>

            <View style={[styles.carTrunk, { backgroundColor: "#1C2128", borderColor: riskColor + "60" }]} />

            <View style={[styles.headlightL, { backgroundColor: riskColor + "EE" }]} />
            <View style={[styles.headlightR, { backgroundColor: riskColor + "EE" }]} />
            <View style={[styles.taillightL, { backgroundColor: "#F85149CC" }]} />
            <View style={[styles.taillightR, { backgroundColor: "#F85149CC" }]} />

            <View style={[styles.wheelFL, { borderColor: riskColor + "90", backgroundColor: "#0D1117" }]} />
            <View style={[styles.wheelFR, { borderColor: riskColor + "90", backgroundColor: "#0D1117" }]} />
            <View style={[styles.wheelRL, { borderColor: riskColor + "60", backgroundColor: "#0D1117" }]} />
            <View style={[styles.wheelRR, { borderColor: riskColor + "60", backgroundColor: "#0D1117" }]} />
          </View>

          <View style={[styles.attitudeRingOuter, { borderColor: riskColor + "25" }]} />
          <View style={[styles.attitudeRingInner, { borderColor: riskColor + "15" }]} />

          <View style={[styles.crosshairH, { backgroundColor: riskColor + "30" }]} />
          <View style={[styles.crosshairV, { backgroundColor: riskColor + "30" }]} />
        </View>
      </Animated.View>

      <View style={[styles.groundShadow, { backgroundColor: riskColor + "15" }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 240,
    height: 200,
    alignItems: "center",
    justifyContent: "center",
  },
  glowContainer: {
    position: "absolute",
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
  },
  glowRing: {
    position: "absolute",
    borderWidth: 1.5,
  },
  coreGlow: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    opacity: 0.35,
  },
  carContainer: {
    width: 200,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  carWrapper: {
    width: 180,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  carTopDown: {
    width: 70,
    height: 130,
    borderRadius: 14,
    borderWidth: 1.5,
    position: "relative",
    alignItems: "center",
    overflow: "visible",
  },
  carHood: {
    width: 60,
    height: 32,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
    marginTop: 4,
  },
  carCabin: {
    width: 68,
    height: 54,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  windshieldFront: {
    width: 52,
    height: 14,
    borderRadius: 3,
    borderWidth: 1,
  },
  cabinMid: {
    width: 60,
    height: 14,
    backgroundColor: "#161B22",
  },
  windshieldRear: {
    width: 50,
    height: 12,
    borderRadius: 3,
    borderWidth: 1,
  },
  carTrunk: {
    width: 58,
    height: 28,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 1,
    marginBottom: 4,
  },
  headlightL: {
    position: "absolute",
    top: 10,
    left: -4,
    width: 8,
    height: 14,
    borderRadius: 4,
  },
  headlightR: {
    position: "absolute",
    top: 10,
    right: -4,
    width: 8,
    height: 14,
    borderRadius: 4,
  },
  taillightL: {
    position: "absolute",
    bottom: 8,
    left: -3,
    width: 6,
    height: 12,
    borderRadius: 3,
  },
  taillightR: {
    position: "absolute",
    bottom: 8,
    right: -3,
    width: 6,
    height: 12,
    borderRadius: 3,
  },
  wheelFL: {
    position: "absolute",
    top: 26,
    left: -14,
    width: 14,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
  },
  wheelFR: {
    position: "absolute",
    top: 26,
    right: -14,
    width: 14,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
  },
  wheelRL: {
    position: "absolute",
    bottom: 22,
    left: -14,
    width: 14,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
  },
  wheelRR: {
    position: "absolute",
    bottom: 22,
    right: -14,
    width: 14,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
  },
  attitudeRingOuter: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  attitudeRingInner: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  crosshairH: {
    position: "absolute",
    width: 170,
    height: 1,
  },
  crosshairV: {
    position: "absolute",
    width: 1,
    height: 170,
  },
  groundShadow: {
    position: "absolute",
    bottom: 0,
    width: 130,
    height: 12,
    borderRadius: 50,
  },
});

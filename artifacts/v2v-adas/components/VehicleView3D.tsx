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
import { useColors } from "@/hooks/useColors";

interface VehicleView3DProps {
  yaw: number;
  pitch: number;
  roll: number;
  riskColor: string;
}

function GlowRing({ delay, riskColor, size }: { delay: number; riskColor: string; size: number }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => {
      progress.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2400, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 0 })
        ),
        -1
      );
    }, delay);
    return () => clearTimeout(t);
  }, [delay]);

  const ringStyle = useAnimatedStyle(() => {
    const d = size + progress.value * 70;
    return {
      width: d,
      height: d,
      borderRadius: d / 2,
      opacity: interpolate(progress.value, [0, 0.15, 1], [0, 0.5, 0]),
      transform: [
        { translateX: -(progress.value * 35) },
        { translateY: -(progress.value * 35) },
      ],
    };
  });

  return <Animated.View style={[styles.glowRing, ringStyle, { borderColor: riskColor }]} />;
}

export function VehicleView3D({ yaw, pitch, roll, riskColor }: VehicleView3DProps) {
  const colors = useColors();
  const animYaw = useSharedValue(0);
  const animPitch = useSharedValue(0);
  const animRoll = useSharedValue(0);
  const breathe = useSharedValue(0.5);

  useEffect(() => {
    animYaw.value = withSpring(yaw, { damping: 14, stiffness: 90 });
    animPitch.value = withSpring(pitch, { damping: 14, stiffness: 90 });
    animRoll.value = withSpring(roll, { damping: 14, stiffness: 90 });
  }, [yaw, pitch, roll]);

  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.4, { duration: 2200, easing: Easing.inOut(Easing.sin) })
      ),
      -1
    );
  }, []);

  const carStyle = useAnimatedStyle(() => {
    const yawDeg = (animYaw.value * 180) / Math.PI;
    const pitchDeg = (animPitch.value * 180) / Math.PI;
    const rollDeg = (animRoll.value * 180) / Math.PI;
    return {
      transform: [
        { perspective: 900 },
        { rotateZ: `${rollDeg}deg` },
        { rotateX: `${pitchDeg * 0.5}deg` },
        { rotateY: `${yawDeg * 0.35}deg` },
      ],
    };
  });

  const coreGlowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(breathe.value, [0.4, 1], [0.1, 0.3]),
    transform: [{ scale: interpolate(breathe.value, [0.4, 1], [0.85, 1.1]) }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.glowContainer}>
        <GlowRing delay={0} riskColor={riskColor} size={100} />
        <GlowRing delay={800} riskColor={riskColor} size={100} />
        <GlowRing delay={1600} riskColor={riskColor} size={100} />
        <Animated.View style={[styles.coreGlow, coreGlowStyle, { backgroundColor: riskColor }]} />
      </View>

      <Animated.View style={[styles.carWrap, carStyle]}>
        <View style={styles.scene}>
          <View style={[styles.attOuter, { borderColor: riskColor + "20" }]} />
          <View style={[styles.attInner, { borderColor: riskColor + "18" }]} />
          <View style={[styles.crossH, { backgroundColor: riskColor + "18" }]} />
          <View style={[styles.crossV, { backgroundColor: riskColor + "18" }]} />

          <View style={[styles.car, { borderColor: riskColor + "70" }]}>
            <View style={[styles.hood, { backgroundColor: "#F0F4F8", borderColor: riskColor + "50" }]} />
            <View style={[styles.cabin, { backgroundColor: "#E8EDF5", borderColor: riskColor + "80" }]}>
              <View style={[styles.wsF, { backgroundColor: riskColor + "20", borderColor: riskColor + "40" }]} />
              <View style={[styles.roof, { backgroundColor: "#D8E0EE" }]} />
              <View style={[styles.wsR, { backgroundColor: riskColor + "14", borderColor: riskColor + "30" }]} />
            </View>
            <View style={[styles.trunk, { backgroundColor: "#F0F4F8", borderColor: riskColor + "50" }]} />

            <View style={[styles.hlL, { backgroundColor: riskColor + "EE" }]} />
            <View style={[styles.hlR, { backgroundColor: riskColor + "EE" }]} />
            <View style={[styles.tlL, { backgroundColor: "#E53935CC" }]} />
            <View style={[styles.tlR, { backgroundColor: "#E53935CC" }]} />

            <View style={[styles.wFL, { borderColor: riskColor + "80", backgroundColor: "#FFFFFF" }]} />
            <View style={[styles.wFR, { borderColor: riskColor + "80", backgroundColor: "#FFFFFF" }]} />
            <View style={[styles.wRL, { borderColor: riskColor + "60", backgroundColor: "#FFFFFF" }]} />
            <View style={[styles.wRR, { borderColor: riskColor + "60", backgroundColor: "#FFFFFF" }]} />
          </View>
        </View>
      </Animated.View>

      <View style={[styles.shadow, { backgroundColor: riskColor + "18" }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: 240, height: 200, alignItems: "center", justifyContent: "center" },
  glowContainer: { position: "absolute", width: 160, height: 160, alignItems: "center", justifyContent: "center" },
  glowRing: { position: "absolute", borderWidth: 1.5 },
  coreGlow: { position: "absolute", width: 100, height: 100, borderRadius: 50 },
  carWrap: { width: 200, height: 180, alignItems: "center", justifyContent: "center" },
  scene: { width: 180, height: 160, alignItems: "center", justifyContent: "center", position: "relative" },
  attOuter: { position: "absolute", width: 160, height: 160, borderRadius: 80, borderWidth: 1, borderStyle: "dashed" },
  attInner: { position: "absolute", width: 110, height: 110, borderRadius: 55, borderWidth: 1, borderStyle: "dashed" },
  crossH: { position: "absolute", width: 170, height: 1 },
  crossV: { position: "absolute", width: 1, height: 170 },
  car: { width: 70, height: 130, borderRadius: 14, borderWidth: 1.5, position: "relative", alignItems: "center", overflow: "visible" },
  hood: { width: 60, height: 32, borderTopLeftRadius: 12, borderTopRightRadius: 12, borderWidth: 1, marginTop: 4 },
  cabin: { width: 68, height: 54, borderWidth: 1, alignItems: "center", justifyContent: "space-between", paddingVertical: 6 },
  wsF: { width: 52, height: 14, borderRadius: 3, borderWidth: 1 },
  roof: { width: 60, height: 14 },
  wsR: { width: 50, height: 12, borderRadius: 3, borderWidth: 1 },
  trunk: { width: 58, height: 28, borderBottomLeftRadius: 10, borderBottomRightRadius: 10, borderWidth: 1, marginBottom: 4 },
  hlL: { position: "absolute", top: 10, left: -4, width: 8, height: 14, borderRadius: 4 },
  hlR: { position: "absolute", top: 10, right: -4, width: 8, height: 14, borderRadius: 4 },
  tlL: { position: "absolute", bottom: 8, left: -3, width: 6, height: 12, borderRadius: 3 },
  tlR: { position: "absolute", bottom: 8, right: -3, width: 6, height: 12, borderRadius: 3 },
  wFL: { position: "absolute", top: 26, left: -14, width: 14, height: 22, borderRadius: 4, borderWidth: 2 },
  wFR: { position: "absolute", top: 26, right: -14, width: 14, height: 22, borderRadius: 4, borderWidth: 2 },
  wRL: { position: "absolute", bottom: 22, left: -14, width: 14, height: 22, borderRadius: 4, borderWidth: 2 },
  wRR: { position: "absolute", bottom: 22, right: -14, width: 14, height: 22, borderRadius: 4, borderWidth: 2 },
  shadow: { position: "absolute", bottom: 0, width: 130, height: 12, borderRadius: 50 },
});

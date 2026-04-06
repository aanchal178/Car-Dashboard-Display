import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withRepeat,
  runOnJS,
  Easing,
  cancelAnimation,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAlerts } from "@/lib/providers/AlertProvider";

const DISPLAY_MS = 5000;

export function AlertOverlay() {
  const colors = useColors();
  const { currentAlert, dismissAlert } = useAlerts();
  const translateY = useSharedValue(-140);
  const opacity = useSharedValue(0);
  const progressWidth = useSharedValue(100);
  const iconPulse = useSharedValue(1);

  const triggerHaptic = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  useEffect(() => {
    if (currentAlert) {
      translateY.value = withSpring(0, { damping: 20, stiffness: 200, mass: 0.8 });
      opacity.value = withTiming(1, { duration: 160 });
      progressWidth.value = 100;
      progressWidth.value = withTiming(0, { duration: DISPLAY_MS, easing: Easing.linear });
      iconPulse.value = withRepeat(
        withSequence(
          withTiming(1.18, { duration: 360, easing: Easing.out(Easing.quad) }),
          withTiming(1, { duration: 360, easing: Easing.in(Easing.quad) })
        ),
        -1
      );
      if (Platform.OS !== "web") runOnJS(triggerHaptic)();
    } else {
      cancelAnimation(iconPulse);
      iconPulse.value = withTiming(1);
      translateY.value = withSpring(-140, { damping: 22, stiffness: 220 });
      opacity.value = withTiming(0, { duration: 180 });
    }
  }, [currentAlert?.id]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%` as any,
  }));
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: iconPulse.value }] }));

  if (!currentAlert) return null;

  const alertColor =
    currentAlert.level === "CRITICAL" ? colors.alertRed
    : currentAlert.level === "HIGH" ? colors.alertRed
    : colors.alertYellow;

  const icon = currentAlert.level === "CRITICAL" ? "alert-octagon" : "alert-circle";

  return (
    <Animated.View style={[styles.wrapper, containerStyle, { pointerEvents: "box-none" }]}>
      <View style={[styles.card, {
        backgroundColor: colors.card,
        borderColor: alertColor,
        shadowColor: alertColor,
      }]}>
        <View style={[styles.leftBar, { backgroundColor: alertColor }]} />

        <View style={styles.row}>
          <Animated.View style={[styles.iconBadge, iconStyle, { backgroundColor: alertColor + "18", borderColor: alertColor + "50" }]}>
            <MaterialCommunityIcons name={icon as any} size={22} color={alertColor} />
          </Animated.View>

          <View style={styles.textCol}>
            <Text style={[styles.level, { color: alertColor, fontFamily: "Inter_700Bold" }]}>
              {currentAlert.level === "CRITICAL" ? "CRITICAL ALERT" : `${currentAlert.level} WARNING`}
            </Text>
            <Text style={[styles.message, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              {currentAlert.message}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => dismissAlert(currentAlert.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={[styles.closeBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
          >
            <MaterialCommunityIcons name="close" size={15} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: alertColor + "20" }]}>
          <Animated.View style={[styles.progressFill, progressStyle, { backgroundColor: alertColor }]} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
    paddingHorizontal: 12,
    paddingTop: Platform.OS === "web" ? 72 : 12,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1.5,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 16,
  },
  leftBar: { position: "absolute", left: 0, top: 0, bottom: 0, width: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    paddingLeft: 18,
    gap: 12,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  textCol: { flex: 1, gap: 3 },
  level: { fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase" },
  message: { fontSize: 13, lineHeight: 18 },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  progressTrack: { height: 3, width: "100%" },
  progressFill: { height: 3, borderRadius: 1.5 },
});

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
import { BlurView } from "expo-blur";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAlerts } from "@/lib/providers/AlertProvider";

const ALERT_DISPLAY_MS = 5000;

export function AlertOverlay() {
  const colors = useColors();
  const { currentAlert, dismissAlert } = useAlerts();
  const translateY = useSharedValue(-120);
  const opacity = useSharedValue(0);
  const progressWidth = useSharedValue(100);
  const iconPulse = useSharedValue(1);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerHaptic = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  useEffect(() => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);

    if (currentAlert) {
      translateY.value = withSpring(0, { damping: 18, stiffness: 180, mass: 0.8 });
      opacity.value = withTiming(1, { duration: 180 });
      progressWidth.value = 100;
      progressWidth.value = withTiming(0, {
        duration: ALERT_DISPLAY_MS,
        easing: Easing.linear,
      });

      iconPulse.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 350, easing: Easing.out(Easing.quad) }),
          withTiming(1, { duration: 350, easing: Easing.in(Easing.quad) })
        ),
        -1
      );

      if (Platform.OS !== "web") {
        runOnJS(triggerHaptic)();
      }
    } else {
      cancelAnimation(iconPulse);
      iconPulse.value = withTiming(1);
      translateY.value = withSpring(-140, { damping: 20, stiffness: 200 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [currentAlert?.id]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%` as any,
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconPulse.value }],
  }));

  if (!currentAlert) return null;

  const alertColor =
    currentAlert.level === "CRITICAL"
      ? colors.alertRed
      : currentAlert.level === "HIGH"
        ? colors.alertRed
        : colors.alertYellow;

  const icon = currentAlert.level === "CRITICAL" ? "alert-octagon" : "alert-circle";

  const innerContent = (
    <>
      <View style={styles.content}>
        <Animated.View style={[styles.iconBadge, iconStyle, { backgroundColor: alertColor + "20", borderColor: alertColor + "50" }]}>
          <MaterialCommunityIcons name={icon as any} size={24} color={alertColor} />
        </Animated.View>

        <View style={styles.textCol}>
          <Text style={[styles.levelText, { color: alertColor, fontFamily: "Inter_700Bold" }]}>
            {currentAlert.level === "CRITICAL" ? "CRITICAL ALERT" : `${currentAlert.level} WARNING`}
          </Text>
          <Text style={[styles.messageText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
            {currentAlert.message}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => dismissAlert(currentAlert.id)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={[styles.closeBtn, { borderColor: colors.border }]}
        >
          <MaterialCommunityIcons name="close" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: alertColor + "20" }]}>
        <Animated.View style={[styles.progressFill, progressStyle, { backgroundColor: alertColor }]} />
      </View>

      <View style={[styles.leftEdge, { backgroundColor: alertColor }]} />
    </>
  );

  return (
    <Animated.View
      style={[styles.outerWrapper, containerStyle]}
      pointerEvents="box-none"
    >
      {Platform.OS !== "web" ? (
        <View style={[styles.container, { borderColor: alertColor + "50", shadowColor: alertColor }]}>
          <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(13,17,23,0.65)" }]} />
          {innerContent}
        </View>
      ) : (
        <View style={[styles.container, {
          borderColor: alertColor + "50",
          backgroundColor: "rgba(20,25,32,0.95)",
          shadowColor: alertColor,
        }]}>
          {innerContent}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
    paddingHorizontal: 12,
    paddingTop: Platform.OS === "web" ? 72 : 12,
  },
  container: {
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 20,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  textCol: {
    flex: 1,
    gap: 3,
  },
  levelText: {
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  messageText: {
    fontSize: 14,
    lineHeight: 19,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  progressTrack: {
    height: 3,
    width: "100%",
  },
  progressFill: {
    height: 3,
    borderRadius: 1.5,
  },
  leftEdge: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
});

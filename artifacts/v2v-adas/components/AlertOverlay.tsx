import React, { useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAlerts } from "@/lib/providers/AlertProvider";
import type { RiskLevel } from "@/lib/models/telemetry";

export function AlertOverlay() {
  const colors = useColors();
  const { currentAlert, dismissAlert } = useAlerts();
  const translateY = useSharedValue(120);
  const opacity = useSharedValue(0);

  const triggerHaptic = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  useEffect(() => {
    if (currentAlert) {
      translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
      opacity.value = withTiming(1, { duration: 200 });
      if (Platform.OS !== "web") {
        runOnJS(triggerHaptic)();
      }
    } else {
      translateY.value = withSpring(120, { damping: 15, stiffness: 150 });
      opacity.value = withTiming(0, { duration: 150 });
    }
  }, [currentAlert]);

  const alertStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!currentAlert && opacity.value === 0) return null;

  const alertColor =
    currentAlert?.level === "CRITICAL"
      ? colors.alertRed
      : currentAlert?.level === "HIGH"
        ? colors.alertRed
        : colors.alertYellow;

  const icon =
    currentAlert?.level === "CRITICAL" ? "alert-octagon" : "alert-circle";

  return (
    <Animated.View
      style={[
        styles.container,
        alertStyle,
        {
          backgroundColor: alertColor + "15",
          borderColor: alertColor,
        },
      ]}
      pointerEvents={currentAlert ? "auto" : "none"}
    >
      <View style={styles.content}>
        <View
          style={[
            styles.iconBadge,
            { backgroundColor: alertColor + "25" },
          ]}
        >
          <MaterialCommunityIcons
            name={icon as any}
            size={22}
            color={alertColor}
          />
        </View>
        <View style={styles.textColumn}>
          <Text
            style={[
              styles.levelText,
              { color: alertColor, fontFamily: "Inter_700Bold" },
            ]}
          >
            {currentAlert?.level} ALERT
          </Text>
          <Text
            style={[
              styles.messageText,
              { color: colors.foreground, fontFamily: "Inter_500Medium" },
            ]}
          >
            {currentAlert?.message}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => currentAlert && dismissAlert(currentAlert.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons
            name="close"
            size={18}
            color={colors.mutedForeground}
          />
        </TouchableOpacity>
      </View>
      <View style={[styles.progressBar, { backgroundColor: alertColor }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  textColumn: {
    flex: 1,
    gap: 2,
  },
  levelText: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  messageText: {
    fontSize: 14,
    lineHeight: 18,
  },
  progressBar: {
    height: 2,
    width: "100%",
  },
});

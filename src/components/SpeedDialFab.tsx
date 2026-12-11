import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

export type FabAction = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
};

type Props = {
  actions: FabAction[];
  accent?: string;
};

export function SpeedDialFab({ actions, accent = "#E5B95C" }: Props) {
  const [open, setOpen] = useState(false);
  const progress = useSharedValue(0);

  const toggle = () => {
    const next = !open;
    Haptics.impactAsync(
      next
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light
    );
    setOpen(next);
    progress.value = withSpring(next ? 1 : 0, { damping: 16, stiffness: 260 });
  };

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(progress.value, [0, 1], [0, 45])}deg` }],
  }));

  return (
    <>
      {open && (
        <Animated.View
          entering={FadeIn.duration(140)}
          exiting={FadeOut.duration(120)}
          style={styles.backdrop}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={toggle} />
        </Animated.View>
      )}

      <View style={styles.container} pointerEvents="box-none">
        {open && (
          <View style={styles.menu}>
            {actions.map((act, idx) => (
              <Animated.View
                key={act.id}
                entering={FadeIn.delay((actions.length - 1 - idx) * 35).duration(
                  140
                )}
                exiting={FadeOut.duration(90)}
              >
                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync();
                    toggle();
                    act.onPress();
                  }}
                  style={({ pressed }) => [
                    styles.pill,
                    pressed && { transform: [{ scale: 0.96 }], opacity: 0.9 },
                  ]}
                >
                  <View style={styles.pillIcon}>
                    <Ionicons name={act.icon} size={14} color="#0C0C0E" />
                  </View>
                  <Text style={styles.pillLabel}>{act.label}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        )}

        <Pressable
          onPress={toggle}
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: accent },
            pressed && { transform: [{ scale: 0.93 }] },
          ]}
        >
          <Animated.View style={iconStyle}>
            <Ionicons name="add" size={26} color="#0C0C0E" />
          </Animated.View>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.58)",
    zIndex: 20,
  },
  container: {
    position: "absolute",
    right: 18,
    bottom: 20,
    alignItems: "flex-end",
    zIndex: 30,
  },
  menu: {
    alignItems: "flex-end",
    gap: 10,
    marginBottom: 14,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#262115",
    borderWidth: 1,
    borderColor: "rgba(229,185,92,0.35)",
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 999,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  pillIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#E5B95C",
    alignItems: "center",
    justifyContent: "center",
  },
  pillLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8F3E6",
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.45,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import {
  CARD_INSET,
  CARD_RADIUS,
  MONO_FONT,
  SELECTION_COLOR,
  VIBES,
  Widget,
} from "../constants/grid";

const EDGE_ZONE = 110; // px from top/bottom edge that triggers scrolling
const MAX_SCROLL_SPEED = 10; // px per frame at the very edge
const SPRING_CONFIG = { damping: 22, stiffness: 320, mass: 0.8 };

type BentoCardProps = {
  widget: Widget;
  cellSize: number;
  selected?: boolean;
  onDragStart: (widget: Widget) => void;
  onDragMove: (widget: Widget, targetCol: number, targetRow: number) => void;
  onDragEnd: (
    widget: Widget,
    targetCol: number,
    targetRow: number,
    onSettled: (finalCol: number, finalRow: number) => void
  ) => void;
  scrollOffsetSV: SharedValue<number>;
  viewportHeight: number;
  onAutoScrollSpeed: (speed: number) => void;
  accentColor: string;
};

export function BentoCard({
  widget,
  cellSize,
  selected = false,
  onDragStart,
  onDragMove,
  onDragEnd,
  scrollOffsetSV,
  viewportHeight,
  onAutoScrollSpeed,
  accentColor,
}: BentoCardProps) {
  const theme = VIBES[widget.vibe];
  const width = widget.colSpan * cellSize - CARD_INSET * 2;
  const height = widget.rowSpan * cellSize - CARD_INSET * 2;

  const posX = useSharedValue(widget.col * cellSize + CARD_INSET);
  const posY = useSharedValue(widget.row * cellSize + CARD_INSET);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const startScrollY = useSharedValue(0);
  const dragY = useSharedValue(0);
  const scale = useSharedValue(1);
  const isDragging = useSharedValue(false);
  const lastCol = useSharedValue(widget.col);
  const lastRow = useSharedValue(widget.row);
  // Add  to BentoCardProps
  const isCompact = widget.colSpan <= 2;
  const coordTag = `${String.fromCharCode(65 + widget.col)}${widget.row + 1}`;

  // Syncs position on tap-to-move or screen resize
  useEffect(() => {
    if (!isDragging.value) {
      posX.value = withSpring(widget.col * cellSize + CARD_INSET, SPRING_CONFIG);
      posY.value = withSpring(widget.row * cellSize + CARD_INSET, SPRING_CONFIG);
    }
  }, [widget.col, widget.row, cellSize]);

  const settleTo = (finalCol: number, finalRow: number) => {
    posX.value = withSpring(finalCol * cellSize + CARD_INSET, SPRING_CONFIG);
    posY.value = withSpring(finalRow * cellSize + CARD_INSET, SPRING_CONFIG);
  };

  // Keeps the card glued to your finger & updates the ghost while auto-scrolling
  useAnimatedReaction(
    () => (isDragging.value ? scrollOffsetSV.value : null),
    (currentScrollY) => {
      if (currentScrollY === null) return;

      const scrollDelta = currentScrollY - startScrollY.value;
      const totalDeltaY = dragY.value + scrollDelta;
      posY.value = startY.value + totalDeltaY;

      const targetRow = widget.row + Math.round(totalDeltaY / cellSize);
      if (targetRow !== lastRow.value) {
        lastRow.value = targetRow;
        runOnJS(Haptics.selectionAsync)();
        runOnJS(onDragMove)(widget, lastCol.value, targetRow);
      }
    }
  );

  const dragGesture = Gesture.Pan()
    .activateAfterLongPress(200)
    .onStart(() => {
      isDragging.value = true;
      startX.value = posX.value;
      startY.value = posY.value;
      startScrollY.value = scrollOffsetSV.value;
      dragY.value = 0;
      scale.value = withSpring(0.95, SPRING_CONFIG);
      lastCol.value = widget.col;
      lastRow.value = widget.row;
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
      runOnJS(onDragStart)(widget);
    })
    .onUpdate((e) => {
      dragY.value = e.translationY;
      const scrollDelta = scrollOffsetSV.value - startScrollY.value;
      const totalDeltaY = e.translationY + scrollDelta;

      posX.value = startX.value + e.translationX;
      posY.value = startY.value + totalDeltaY;

      // Trigger edge auto-scroll based on finger position on screen
      let speed = 0;
      if (e.absoluteY < EDGE_ZONE) {
        const intensity = (EDGE_ZONE - e.absoluteY) / EDGE_ZONE;
        speed = -MAX_SCROLL_SPEED * Math.min(1, intensity);
      } else if (e.absoluteY > viewportHeight - EDGE_ZONE) {
        const intensity =
          (e.absoluteY - (viewportHeight - EDGE_ZONE)) / EDGE_ZONE;
        speed = MAX_SCROLL_SPEED * Math.min(1, intensity);
      }
      runOnJS(onAutoScrollSpeed)(speed);

      const targetCol = widget.col + Math.round(e.translationX / cellSize);
      const targetRow = widget.row + Math.round(totalDeltaY / cellSize);

      if (targetCol !== lastCol.value || targetRow !== lastRow.value) {
        lastCol.value = targetCol;
        lastRow.value = targetRow;
        runOnJS(Haptics.selectionAsync)();
        runOnJS(onDragMove)(widget, targetCol, targetRow);
      }
    })
    .onEnd((e) => {
      runOnJS(onAutoScrollSpeed)(0);
      const scrollDelta = scrollOffsetSV.value - startScrollY.value;
      const targetCol = widget.col + Math.round(e.translationX / cellSize);
      const targetRow =
        widget.row + Math.round((e.translationY + scrollDelta) / cellSize);
      runOnJS(onDragEnd)(widget, targetCol, targetRow, settleTo);
    })
    .onFinalize(() => {
      isDragging.value = false;
      runOnJS(onAutoScrollSpeed)(0);
      scale.value = withSpring(1, SPRING_CONFIG);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: posX.value },
      { translateY: posY.value },
      { scale: scale.value },
    ],
    zIndex: isDragging.value ? 100 : 1,
    opacity: isDragging.value ? 0.92 : 1,
  }));

  return (
    <GestureDetector gesture={dragGesture}>
      <Animated.View style={[styles.wrapper, { width, height }, animatedStyle]}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.surface,
              borderColor: `${theme.ink}22`, // subtle 13% hairline rim
              padding: isCompact ? 10 : 14,
            },
          ]}
        >
          {/* Telemetry Header */}
          <View style={styles.cardHeader}>
            <View style={styles.labelRow}>
              {widget.statusColor && (
                <View
                  style={[styles.statusDot, { backgroundColor: widget.statusColor }]}
                />
              )}
              <Text style={[styles.micro, { color: theme.ink }]} numberOfLines={1}>
                {widget.label}
              </Text>
            </View>

            {!isCompact && (
              <Text style={[styles.coordTag, { color: theme.ink }]} numberOfLines={1}>
                {widget.indexTag} · {coordTag}
              </Text>
            )}
          </View>

          {/* Hero Value + Unit */}
          <View style={isCompact ? styles.valueCol : styles.valueRow}>
            <Text
              style={[
                styles.hero,
                { color: theme.ink, fontSize: isCompact ? 24 : 32 },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {widget.value}
            </Text>
            {widget.unit && (
              <Text
                style={[
                  styles.unit,
                  { color: theme.ink },
                  !isCompact && styles.unitInline,
                ]}
                numberOfLines={1}
              >
                {widget.unit}
              </Text>
            )}
          </View>
        </View>

        {selected && (
          <View
            style={[
              StyleSheet.absoluteFill,
              styles.selectionBox,
              { borderColor: accentColor },
            ]}
            pointerEvents="none"
          >
            <View style={[styles.handle, styles.topLeft, { borderColor: accentColor }]} />
            <View style={[styles.handle, styles.topRight, { borderColor: accentColor }]} />
            <View style={[styles.handle, styles.bottomLeft, { borderColor: accentColor }]} />
            <View style={[styles.handle, styles.bottomRight, { borderColor: accentColor }]} />
            <View style={[styles.sizeBadge, { backgroundColor: accentColor }]}>
              <Text style={styles.sizeBadgeText}>
                {widget.colSpan} × {widget.rowSpan}
              </Text>
            </View>
          </View>
        )}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  selectionBox: {
    borderWidth: 1.5,
    borderColor: SELECTION_COLOR,
    borderRadius: 2,
  },
  handle: {
    position: "absolute",
    width: 8,
    height: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: SELECTION_COLOR,
  },
  topLeft: { top: -4, left: -4 },
  topRight: { top: -4, right: -4 },
  bottomLeft: { bottom: -4, left: -4 },
  bottomRight: { bottom: -4, right: -4 },
  sizeBadge: {
    position: "absolute",
    bottom: -22,
    alignSelf: "center",
    backgroundColor: SELECTION_COLOR,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sizeBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  card: {
    flex: 1,
    borderRadius: CARD_RADIUS,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "space-between",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexShrink: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  micro: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    opacity: 0.72,
    flexShrink: 1,
  },
  coordTag: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    opacity: 0.45,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  valueCol: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
  hero: {
    fontWeight: "800",
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
  },
  unit: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: "600",
    opacity: 0.6,
    textTransform: "uppercase",
  },
  unitInline: {
    marginLeft: 5,
  },
});
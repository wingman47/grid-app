import { StyleSheet, Text, View } from "react-native";
import {
  CARD_INSET,
  CARD_RADIUS,
  SELECTION_COLOR,
  VIBES,
  Widget,
} from "../constants/grid";

type BentoCardProps = {
  widget: Widget;
  cellSize: number;
  selected?: boolean;
};

const HANDLE_CORNERS = [
  "topLeft",
  "topRight",
  "bottomLeft",
  "bottomRight",
] as const;

export function BentoCard({
  widget,
  cellSize,
  selected = false,
}: BentoCardProps) {
  const theme = VIBES[widget.vibe];
  const left = widget.col * cellSize + CARD_INSET;
  const top = widget.row * cellSize + CARD_INSET;
  const width = widget.colSpan * cellSize - CARD_INSET * 2;
  const height = widget.rowSpan * cellSize - CARD_INSET * 2;

  return (
    <View style={[styles.wrapper, { left, top, width, height }]}>
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Text style={[styles.micro, { color: theme.ink }]} numberOfLines={1}>
          {widget.label}
        </Text>
        <Text
          style={[styles.hero, { color: theme.ink }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {widget.value}
        </Text>
      </View>

      {selected && (
        <View
          style={[StyleSheet.absoluteFill, styles.selectionBox]}
          pointerEvents="none"
        >
          {HANDLE_CORNERS.map((corner) => (
            <View key={corner} style={[styles.handle, styles[corner]]} />
          ))}

          <View style={styles.sizeBadge}>
            <Text style={styles.sizeBadgeText}>
              {widget.colSpan} × {widget.rowSpan}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
  },
  card: {
    flex: 1,
    borderRadius: CARD_RADIUS,
    padding: 16,
    justifyContent: "space-between",
  },
  micro: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    opacity: 0.75,
  },
  hero: {
    fontSize: 32,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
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
});
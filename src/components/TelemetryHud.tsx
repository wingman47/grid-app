import { StyleSheet, Text, View } from "react-native";
import { MONO_FONT } from "../constants/grid";

type TelemetryHudProps = {
  totalCols: number;
  totalRows: number;
  accentColor: string;
  activePreview?: {
    col: number;
    row: number;
    colSpan: number;
    rowSpan: number;
    valid: boolean;
  } | null;
};

export function TelemetryHud({
  totalCols,
  totalRows,
  accentColor,
  activePreview,
}: TelemetryHudProps) {
  const dotColor = activePreview
    ? activePreview.valid
      ? accentColor
      : "#FF453A"
    : accentColor;

  const statusText = activePreview
    ? `POS: ${String.fromCharCode(65 + activePreview.col)}${String(
        activePreview.row + 1
      ).padStart(2, "0")} · ${activePreview.colSpan}×${activePreview.rowSpan}`
    : "IDLE";

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
        <Text style={styles.text}>
          GRID {totalCols}×{totalRows} // SNAP: 1U
        </Text>
      </View>

      <Text
        style={[
          styles.text,
          activePreview && { color: dotColor, opacity: 1 },
        ]}
      >
        {statusText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 32,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.1)",
    backgroundColor: "#121212",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 0.8,
    color: "rgba(255,255,255,0.55)",
  },
});
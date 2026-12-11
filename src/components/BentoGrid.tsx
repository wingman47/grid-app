import * as Haptics from "expo-haptics";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SharedValue } from "react-native-reanimated";
import {
  CARD_INSET,
  CARD_RADIUS,
  CELLS_PER_MAJOR,
  GridAppearance,
  MIN_TRAILING_CELLS,
  MONO_FONT,
  Widget,
} from "../constants/grid";
import { canPlaceWidget } from "../utils/gridMath";
import { BentoCard } from "./BentoCard";
import { LeftRuler } from "./GridRulers";

const INITIAL_WIDGETS: Widget[] = [
  {
    id: "w1",
    indexTag: "01",
    col: 0,
    row: 0,
    colSpan: 4,
    rowSpan: 4,
    vibe: "matcha",
    label: "Steps",
    value: "6,421",
  },
  {
    id: "w2",
    indexTag: "02",
    col: 6,
    row: 2,
    colSpan: 4,
    rowSpan: 2,
    vibe: "carbon",
    label: "Bench Press",
    value: "80",
    unit: "kg",
  },
  {
    id: "w3",
    indexTag: "03",
    col: 4,
    row: 2,
    colSpan: 2,
    rowSpan: 2,
    vibe: "carbon",
    label: "HRV",
    value: "64",
    unit: "ms",
    statusColor: "#FF9F0A",
  },
  {
    id: "w4",
    indexTag: "04",
    col: 0,
    row: 4,
    colSpan: 8,
    rowSpan: 2,
    vibe: "cobalt",
    label: "Water",
    value: "1,250",
    unit: "ml",
  },
];

export type DragPreview = {
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
  valid: boolean;
};

type BentoGridProps = {
  gridWidth: number;
  cellSize: number;
  minMajorRows: number;
  onDragStateChange: (isDragging: boolean) => void;
  scrollOffsetSV: SharedValue<number>;
  viewportHeight: number;
  onAutoScrollSpeed: (speed: number) => void;
  appearance: GridAppearance;
  onPreviewChange?: (preview: DragPreview | null) => void;
};

export function BentoGrid({
  gridWidth,
  cellSize,
  minMajorRows,
  onDragStateChange,
  scrollOffsetSV,
  viewportHeight,
  onAutoScrollSpeed,
  appearance,
  onPreviewChange,
}: BentoGridProps) {
  const [widgets, setWidgets] = useState<Widget[]>(INITIAL_WIDGETS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragPreview, setDragPreview] = useState<DragPreview | null>(null);

  const lowestRow = widgets.reduce(
    (max, w) => Math.max(max, w.row + w.rowSpan),
    0
  );
  const contentMajorRows = Math.ceil(
    (lowestRow + MIN_TRAILING_CELLS) / CELLS_PER_MAJOR
  );
  const effectiveMajorRows = Math.max(minMajorRows, contentMajorRows);
  const totalRows = effectiveMajorRows * CELLS_PER_MAJOR;
  const gridHeight = totalRows * cellSize;

  const updatePreview = (next: DragPreview | null) => {
    setDragPreview(next);
    onPreviewChange?.(next);
  };

  const handleDragStart = (widget: Widget) => {
    onDragStateChange(true);
    setSelectedId(widget.id);
    updatePreview({
      col: widget.col,
      row: widget.row,
      colSpan: widget.colSpan,
      rowSpan: widget.rowSpan,
      valid: true,
    });
  };

  const handleDragMove = (
    widget: Widget,
    targetCol: number,
    targetRow: number
  ) => {
    const valid = canPlaceWidget(
      widgets,
      targetCol,
      targetRow,
      widget.colSpan,
      widget.rowSpan,
      widget.id
    );
    updatePreview({
      col: targetCol,
      row: targetRow,
      colSpan: widget.colSpan,
      rowSpan: widget.rowSpan,
      valid,
    });
  };

  const handleDragEnd = (
    widget: Widget,
    targetCol: number,
    targetRow: number,
    onSettled: (finalCol: number, finalRow: number) => void
  ) => {
    onAutoScrollSpeed(0);
    onDragStateChange(false);
    updatePreview(null);
    setSelectedId(null);

    const valid = canPlaceWidget(
      widgets,
      targetCol,
      targetRow,
      widget.colSpan,
      widget.rowSpan,
      widget.id
    );

    if (!valid) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      onSettled(widget.col, widget.row);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSettled(targetCol, targetRow);
    setWidgets((prev) =>
      prev.map((w) =>
        w.id === widget.id ? { ...w, col: targetCol, row: targetRow } : w
      )
    );
  };

  return (
    <View style={styles.row}>
      <LeftRuler totalRows={totalRows} cellSize={cellSize} />

      <View
        style={[styles.gridContainer, { width: gridWidth, height: gridHeight }]}
      >
        {/* Live snap preview while dragging */}
        {dragPreview &&
          (() => {
            const ghostColor = dragPreview.valid
              ? appearance.accentColor
              : "#FF453A";
            const coord = `${String.fromCharCode(65 + dragPreview.col)}${dragPreview.row + 1
              }`;
            const boxRect = {
              left: dragPreview.col * cellSize + CARD_INSET,
              top: dragPreview.row * cellSize + CARD_INSET,
              width: dragPreview.colSpan * cellSize - CARD_INSET * 2,
              height: dragPreview.rowSpan * cellSize - CARD_INSET * 2,
            };

            return (
              <View
                pointerEvents="none"
                style={[
                  styles.ghostBase,
                  boxRect,
                  { backgroundColor: `${ghostColor}18` },
                  appearance.ghostStyle === "dashed" && {
                    borderWidth: 1.5,
                    borderStyle: "dashed",
                    borderColor: ghostColor,
                    borderRadius: CARD_RADIUS,
                  },
                ]}
              >
                {appearance.ghostStyle === "brackets" && (
                  <>
                    <View
                      style={[
                        styles.bracket,
                        styles.bTL,
                        { borderColor: ghostColor },
                      ]}
                    />
                    <View
                      style={[
                        styles.bracket,
                        styles.bTR,
                        { borderColor: ghostColor },
                      ]}
                    />
                    <View
                      style={[
                        styles.bracket,
                        styles.bBL,
                        { borderColor: ghostColor },
                      ]}
                    />
                    <View
                      style={[
                        styles.bracket,
                        styles.bBR,
                        { borderColor: ghostColor },
                      ]}
                    />
                  </>
                )}

                <Text style={[styles.ghostLabel, { color: ghostColor }]}>
                  {coord} · {dragPreview.colSpan}×{dragPreview.rowSpan}
                </Text>
              </View>
            );
          })()}

        {widgets.map((widget) => (
          <BentoCard
            key={widget.id}
            widget={widget}
            cellSize={cellSize}
            selected={widget.id === selectedId}
            accentColor={appearance.accentColor}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
            scrollOffsetSV={scrollOffsetSV}
            viewportHeight={viewportHeight}
            onAutoScrollSpeed={onAutoScrollSpeed}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
  },
  gridContainer: {
    position: "relative",
  },
  ghostBase: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  bracket: {
    position: "absolute",
    width: 12,
    height: 12,
  },
  bTL: {
    top: 0,
    left: 0,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderTopLeftRadius: 3,
  },
  bTR: {
    top: 0,
    right: 0,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderTopRightRadius: 3,
  },
  bBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderBottomLeftRadius: 3,
  },
  bBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderBottomRightRadius: 3,
  },
  ghostLabel: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.6,
  },
});
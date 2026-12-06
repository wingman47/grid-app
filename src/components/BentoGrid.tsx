import { StyleSheet, View } from "react-native";
import {
  CELLS_PER_MAJOR,
  MIN_TRAILING_CELLS,
  Widget,
} from "../constants/grid";
import { BentoCard } from "./BentoCard";
import { LeftRuler } from "./GridRulers"; // 1. Add import

const MOCK_WIDGETS: Widget[] = [
  {
    id: "w1",
    col: 0,
    row: 0,
    colSpan: 4, // 2 major blocks wide
    rowSpan: 4, // 2 major blocks tall
    vibe: "matcha",
    label: "Steps",
    value: "6,421",
  },
  {
    id: "w2",
    col: 4,
    row: 0,
    colSpan: 4,
    rowSpan: 2,
    vibe: "carbon",
    label: "Bench Press",
    value: "80 kg",
  },
  {
    id: "w3",
    col: 0,
    row: 4,
    colSpan: 8, // 4 major blocks wide
    rowSpan: 2,
    vibe: "cobalt",
    label: "Water",
    value: "1,250 ml",
  },
];

type BentoGridProps = {
  gridWidth: number;
  cellSize: number;
  minMajorRows: number;
};

export function BentoGrid({
  gridWidth,
  cellSize,
  minMajorRows,
}: BentoGridProps) {
  const lowestRow = MOCK_WIDGETS.reduce(
    (max, w) => Math.max(max, w.row + w.rowSpan),
    0
  );
  const contentMajorRows = Math.ceil(
    (lowestRow + MIN_TRAILING_CELLS) / CELLS_PER_MAJOR
  );
  const effectiveMajorRows = Math.max(minMajorRows, contentMajorRows);

  // 2. Pull totalRows out so LeftRuler can use it
  const totalRows = effectiveMajorRows * CELLS_PER_MAJOR;
  const gridHeight = totalRows * cellSize;

  return (
    // 3. Wrap LeftRuler and gridContainer side-by-side
    <View style={styles.row}>
      <LeftRuler totalRows={totalRows} cellSize={cellSize} />

      <View style={[styles.gridContainer, { width: gridWidth, height: gridHeight }]}>
        {MOCK_WIDGETS.map((widget) => (
          <BentoCard
            key={widget.id}
            widget={widget}
            cellSize={cellSize}
            selected={widget.id === "w1"}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // 4. Add horizontal flex row
  row: {
    flexDirection: "row",
  },
  gridContainer: {
    position: "relative",
  },
});
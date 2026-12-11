import { StyleSheet, Text, View } from "react-native";
import {
    CANVAS_BACKGROUND,
    CELLS_PER_MAJOR,
    MONO_FONT,
    RULER_BORDER_COLOR,
    RULER_SIZE,
    RULER_TEXT_COLOR,
} from "../constants/grid";

type TopRulerProps = {
    totalCols: number;
    cellSize: number;
    horizontalMargin: number;
};

export function TopRuler({
    totalCols,
    cellSize,
    horizontalMargin,
}: TopRulerProps) {
    const majorCols = Math.floor(totalCols / CELLS_PER_MAJOR);
    const majorSize = cellSize * CELLS_PER_MAJOR;

    return (
        <View
            style={[
                styles.topRuler,
                {
                    height: RULER_SIZE,
                    paddingHorizontal: horizontalMargin,
                },
            ]}
        >
            {/* Top-left "+" corner */}
            <View style={[styles.cornerCell, { width: RULER_SIZE, height: RULER_SIZE }]}>
                <Text style={styles.rulerText}>+</Text>
            </View>

            {/* A, B, C, D, E labels */}
            {Array.from({ length: majorCols }).map((_, i) => (
                <View
                    key={i}
                    style={[styles.colCell, { width: majorSize, height: RULER_SIZE }]}
                >
                    <Text style={styles.rulerText}>{String.fromCharCode(65 + i)}</Text>
                    <View style={styles.tick} />
                </View>
            ))}
        </View>
    );
}

type LeftRulerProps = {
    totalRows: number;
    cellSize: number;
};

export function LeftRuler({ totalRows, cellSize }: LeftRulerProps) {
    return (
        <View style={styles.leftRuler}>
            {Array.from({ length: totalRows }, (_, i) => (
                <View key={i} style={[styles.leftCell, { height: cellSize }]}>
                    <Text style={styles.label}>{i + 1}</Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    topCell: {
        alignItems: "center",
        justifyContent: "center",
    },
    leftRuler: {
        width: RULER_SIZE,
    },
    leftCell: {
        alignItems: "center",
        justifyContent: "center",
    },
    label: {
        fontFamily: MONO_FONT,
        fontSize: 9,
        color: RULER_TEXT_COLOR,
        fontVariant: ["tabular-nums"],
    },
    topRuler: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: CANVAS_BACKGROUND,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: "rgba(255,255,255,0.12)",
        zIndex: 10,
    },
    cornerCell: {
        alignItems: "center",
        justifyContent: "center",
        borderRightWidth: StyleSheet.hairlineWidth,
        borderRightColor: "rgba(255,255,255,0.12)",
    },
    colCell: {
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
    },
    rulerText: {
        fontFamily: MONO_FONT,
        fontSize: 10,
        color: "rgba(255, 255, 255, 0.55)",
        includeFontPadding: false,
    },
    tick: {
        position: "absolute",
        right: 0,
        bottom: 0,
        width: StyleSheet.hairlineWidth,
        height: 5,
        backgroundColor: "rgba(255,255,255,0.22)",
    },
});
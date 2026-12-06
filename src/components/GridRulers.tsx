import { Platform, StyleSheet, Text, View } from "react-native";
import {
    RULER_BORDER_COLOR,
    RULER_SIZE,
    RULER_TEXT_COLOR,
} from "../constants/grid";

const MONO_FONT = Platform.select({
    ios: "Menlo",
    android: "monospace",
    default: "monospace",
});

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
    return (
        <View style={[styles.topRuler, { paddingHorizontal: horizontalMargin }]}>
            {/* Blank corner intersection */}
            <View style={styles.cornerCell} />

            {Array.from({ length: totalCols }, (_, i) => (
                <View key={i} style={[styles.topCell, { width: cellSize }]}>
                    <Text style={styles.label}>{String.fromCharCode(65 + i)}</Text>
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
    topRuler: {
        flexDirection: "row",
        height: RULER_SIZE,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: RULER_BORDER_COLOR,
    },
    cornerCell: {
        width: RULER_SIZE,
        height: RULER_SIZE,
    },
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
});
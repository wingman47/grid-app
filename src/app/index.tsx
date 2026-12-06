import { useRef } from "react";
import { Animated, StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BentoGrid } from "../components/BentoGrid";
import { GridBackground } from "../components/GridBackground";
import {
  CANVAS_BACKGROUND,
  CELLS_PER_MAJOR,
  MAJOR_COLS,
  OVERSCROLL_MAJOR_ROWS,
  SCREEN_PADDING,
  SCROLL_EVENT_THROTTLE,
  RULER_SIZE
} from "../constants/grid";
import { TopRuler } from "@/components/GridRulers";

export default function Index() {
  const { width, height } = useWindowDimensions();

  // Floor majorSize so grid lines and cards never drift by 1px
  const majorSize = Math.floor(
    (width - SCREEN_PADDING * 2 - RULER_SIZE) / MAJOR_COLS
  );
  const gridWidth = majorSize * MAJOR_COLS;
  const totalWidth = RULER_SIZE + gridWidth;
  const horizontalMargin = (width - totalWidth) / 2;
  const cellSize = majorSize / CELLS_PER_MAJOR;
  const totalCols = MAJOR_COLS * CELLS_PER_MAJOR;
  const backdropHeight = height + majorSize * OVERSCROLL_MAJOR_ROWS;

  const scrollY = useRef(new Animated.Value(0)).current;
  const patternOffsetY = Animated.multiply(
    Animated.modulo(scrollY, cellSize),
    -1
  );

  const minMajorRows = Math.ceil(height / majorSize) + OVERSCROLL_MAJOR_ROWS;

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopRuler
        totalCols={totalCols}
        cellSize={cellSize}
        horizontalMargin={horizontalMargin}
      />

      <View style={styles.container}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.gridBackdrop,
            {
              top: SCREEN_PADDING - majorSize,
              left: horizontalMargin + RULER_SIZE,
              width: gridWidth,
              height: backdropHeight,
              transform: [{ translateY: patternOffsetY }],
            },
          ]}
        >
          <GridBackground
            width={gridWidth}
            height={backdropHeight}
            tileSize={cellSize}
          />
        </Animated.View>

        <Animated.ScrollView
          contentContainerStyle={{
            paddingVertical: SCREEN_PADDING,
            paddingHorizontal: horizontalMargin,
          }}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={SCROLL_EVENT_THROTTLE}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
        >
          <BentoGrid
            gridWidth={gridWidth}
            cellSize={cellSize}
            minMajorRows={minMajorRows}
          />
        </Animated.ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CANVAS_BACKGROUND,
  },
  container: {
    flex: 1,
    overflow: "hidden",
  },
  gridBackdrop: {
    position: "absolute",
  },
});
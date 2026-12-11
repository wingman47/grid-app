import { TopRuler } from "@/components/GridRulers";
import { ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { BentoGrid, DragPreview } from "../../components/BentoGrid";
import { GridBackground } from "../../components/GridBackground";
import { TelemetryHud } from "../../components/TelemetryHud";
import {
  ACCENT_PRESETS,
  CANVAS_BACKGROUND,
  CELLS_PER_MAJOR,
  GridAppearance,
  MAJOR_COLS,
  OVERSCROLL_MAJOR_ROWS,
  RULER_SIZE,
  SCREEN_PADDING,
  SCROLL_EVENT_THROTTLE,
  GRID_COLS
} from "../../constants/grid";

export default function Index() {
  const [isDragging, setIsDragging] = useState(false);
  const [activePreview, setActivePreview] = useState<DragPreview | null>(null);
  const [appearance, setAppearance] = useState<GridAppearance>({
    accentColor: ACCENT_PRESETS.signalGreen,
    ghostStyle: "brackets",
  });

  const { width, height } = useWindowDimensions();
  const scrollViewHeightRef = useRef(height);
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollOffsetSV = useSharedValue(0);
  const contentHeightRef = useRef(0);
  const autoScrollSpeedRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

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
    Animated.modulo(scrollY, majorSize),
    -1
  );

  const minMajorRows = Math.ceil(height / majorSize) + OVERSCROLL_MAJOR_ROWS;
  const minTotalRows = minMajorRows * CELLS_PER_MAJOR;

  const runAutoScroll = useCallback(() => {
    const speed = autoScrollSpeedRef.current;
    if (speed === 0) {
      rafRef.current = null;
      return;
    }

    const maxScrollY = Math.max(
      0,
      contentHeightRef.current - scrollViewHeightRef.current
    );
    const nextY = Math.max(
      0,
      Math.min(scrollOffsetSV.value + speed, maxScrollY)
    );

    if (nextY !== scrollOffsetSV.value) {
      scrollOffsetSV.value = nextY;
      scrollViewRef.current?.scrollTo({ y: nextY, animated: false });
    }

    rafRef.current = requestAnimationFrame(runAutoScroll);
  }, [scrollOffsetSV]);

  const setAutoScrollSpeed = useCallback(
    (speed: number) => {
      autoScrollSpeedRef.current = speed;
      if (speed !== 0 && rafRef.current === null) {
        rafRef.current = requestAnimationFrame(runAutoScroll);
      }
    },
    [runAutoScroll]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>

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
        <TopRuler
          totalCols={GRID_COLS}
          cellSize={cellSize}
          horizontalMargin={horizontalMargin}
        />
        <Animated.ScrollView
          ref={scrollViewRef}
          onLayout={(e) => {
            scrollViewHeightRef.current = e.nativeEvent.layout.height;
          }}
          scrollEnabled={!isDragging}
          onContentSizeChange={(_, h) => {
            contentHeightRef.current = h;
          }}
          contentContainerStyle={{
            paddingVertical: SCREEN_PADDING,
            paddingHorizontal: horizontalMargin,
          }}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={SCROLL_EVENT_THROTTLE}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            {
              useNativeDriver: true,
              listener: (e: any) => {
                scrollOffsetSV.value = e.nativeEvent.contentOffset.y;
              },
            }
          )}
        >
          <BentoGrid
            gridWidth={gridWidth}
            cellSize={cellSize}
            minMajorRows={minMajorRows}
            onDragStateChange={setIsDragging}
            scrollOffsetSV={scrollOffsetSV}
            viewportHeight={height}
            onAutoScrollSpeed={setAutoScrollSpeed}
            appearance={appearance}
            onPreviewChange={setActivePreview}
          />
        </Animated.ScrollView>
      </View>

      <TelemetryHud
        totalCols={totalCols}
        totalRows={minTotalRows}
        accentColor={appearance.accentColor}
        activePreview={activePreview}
      />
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
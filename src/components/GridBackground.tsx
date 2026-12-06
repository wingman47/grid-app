import { StyleSheet } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import {
  DEFAULT_GRID_LINE_COLOR,
  DEFAULT_GRID_TILE_SIZE,
  GRID_PATTERN_ID,
} from "../constants/grid";

type GridBackgroundProps = {
  width: number;
  height: number;
  tileSize?: number;
  color?: string;
};

export function GridBackground({
  width,
  height,
  tileSize = DEFAULT_GRID_TILE_SIZE,
  color = DEFAULT_GRID_LINE_COLOR,
}: GridBackgroundProps) {
  if (width <= 0 || height <= 0 || tileSize <= 0) {
    return null;
  }

  const half = tileSize / 2;

  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <Pattern
          id={GRID_PATTERN_ID}
          patternUnits="userSpaceOnUse"
          width={tileSize}
          height={tileSize}
        >
          <Path
            d={`M${half},0 l0,${tileSize} M0,${half} l${tileSize},0`}
            stroke={color}
            strokeWidth={1}
          />
        </Pattern>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${GRID_PATTERN_ID})`} />
    </Svg>
  );
}
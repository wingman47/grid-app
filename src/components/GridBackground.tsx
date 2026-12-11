import Svg, { Defs, Line, Pattern, Rect } from "react-native-svg";
import { CELLS_PER_MAJOR } from "../constants/grid";

type GridBackgroundProps = {
  width: number;
  height: number;
  tileSize: number; // cellSize
};

export function GridBackground({
  width,
  height,
  tileSize,
}: GridBackgroundProps) {
  const majorSize = tileSize * CELLS_PER_MAJOR;
  const arm = 3.5; // half-length of each "+" crosshair arm

  return (
    <Svg width={width} height={height}>
      <Defs>
        <Pattern
          id="cadCrosshairGrid"
          width={majorSize}
          height={majorSize}
          patternUnits="userSpaceOnUse"
        >
          {/* Minor subdivision lines */}
          <Line
            x1={tileSize}
            y1={0}
            x2={tileSize}
            y2={majorSize}
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={1}
          />
          <Line
            x1={0}
            y1={tileSize}
            x2={majorSize}
            y2={tileSize}
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={1}
          />

          {/* Major grid lines */}
          <Line
            x1={0}
            y1={0}
            x2={0}
            y2={majorSize}
            stroke="rgba(255,255,255,0.09)"
            strokeWidth={1}
          />
          <Line
            x1={0}
            y1={0}
            x2={majorSize}
            y2={0}
            stroke="rgba(255,255,255,0.09)"
            strokeWidth={1}
          />

          {/* "+" Crosshairs at major intersections (split across tile corners) */}
          <Line x1={0} y1={0} x2={arm} y2={0} stroke="rgba(255,255,255,0.38)" strokeWidth={1} />
          <Line x1={0} y1={0} x2={0} y2={arm} stroke="rgba(255,255,255,0.38)" strokeWidth={1} />

          <Line x1={majorSize - arm} y1={0} x2={majorSize} y2={0} stroke="rgba(255,255,255,0.38)" strokeWidth={1} />
          <Line x1={majorSize} y1={0} x2={majorSize} y2={arm} stroke="rgba(255,255,255,0.38)" strokeWidth={1} />

          <Line x1={0} y1={majorSize - arm} x2={0} y2={majorSize} stroke="rgba(255,255,255,0.38)" strokeWidth={1} />
          <Line x1={0} y1={majorSize} x2={arm} y2={majorSize} stroke="rgba(255,255,255,0.38)" strokeWidth={1} />

          <Line x1={majorSize - arm} y1={majorSize} x2={majorSize} y2={majorSize} stroke="rgba(255,255,255,0.38)" strokeWidth={1} />
          <Line x1={majorSize} y1={majorSize - arm} x2={majorSize} y2={majorSize} stroke="rgba(255,255,255,0.38)" strokeWidth={1} />
        </Pattern>
      </Defs>

      <Rect width={width} height={height} fill="url(#cadCrosshairGrid)" />
    </Svg>
  );
}
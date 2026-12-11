import { Platform } from "react-native";

export const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export type GhostStyle = "brackets" | "dashed";

export const ACCENT_PRESETS = {
  signalGreen: "#00FF66",
  cadBlue: "#0D99FF",
  amber: "#FF9F0A",
  chalk: "#E5E5EA",
} as const;

export type GridAppearance = {
  accentColor: string;
  ghostStyle: GhostStyle;
};

/** Number of major grid blocks across the horizontal axis. */
export const MAJOR_COLS = 5;

/** Number of logical snap cells (rows and columns) inside each major block. */
export const CELLS_PER_MAJOR = 2;

/** Outer horizontal/vertical padding (px) around the grid inside the viewport. */
export const SCREEN_PADDING = 16;

/** Extra major rows rendered beyond the viewport (1 above, 1 below) to cover overscroll. */
export const OVERSCROLL_MAJOR_ROWS = 2;

/** Minimum empty logical rows kept below the lowest widget for scrolling and dropping. */
export const MIN_TRAILING_CELLS = 6;

/** Scroll event throttle interval (ms, ~60fps) for syncing the grid backdrop animation. */
export const SCROLL_EVENT_THROTTLE = 16;

/** Canvas background color behind the grid and cards. */
export const CANVAS_BACKGROUND = "#161616";

/** SVG <Pattern> ID used to tile the grid backdrop. */
export const GRID_PATTERN_ID = "grid-pattern";

export const GRID_COLS = 10;

/** Fallback tile size (px) for GridBackground when no tileSize prop is passed. */
export const DEFAULT_GRID_TILE_SIZE = 12;

/** Default stroke color for background grid lines. */
export const DEFAULT_GRID_LINE_COLOR = "rgba(255, 255, 255, 0.25)";

/** Inner inset (px) around each card inside its grid bounds (creates an 8px gap between neighbors). */
export const CARD_INSET = 4;

/** Corner radius (px) applied to each Bento card surface. */
export const CARD_RADIUS = 8;

/** Accent color for the active card selection border, corner handles, and size badge. */
export const SELECTION_COLOR = "#0D99FF";

/** Width/height (px) of the slim CAD coordinate rulers. */
export const RULER_SIZE = 18;

/** Faint monospace text color for ruler labels. */
export const RULER_TEXT_COLOR = "rgba(255, 255, 255, 1)";

/** Subtle divider line separating rulers from the canvas. */
export const RULER_BORDER_COLOR = "rgba(255, 255, 255, 0.1)";

/** Visual color themes ("vibes") available for Bento cards. */
export const VIBES = {
  matcha: {
    surface: "#E5EBD9",
    ink: "#34452F",
    accent: "#8BA477",
  },
  carbon: {
    surface: "#292929",
    ink: "#FFFFFF",
    accent: "#777777",
  },
  cobalt: {
    surface: "#DCE5FA",
    ink: "#1D3470",
    accent: "#4169E1",
  },
  blush: {
    surface: "#F8E1E5",
    ink: "#713B48",
    accent: "#E89AAA",
  },
} as const;

export type Vibe = keyof typeof VIBES;

export type Widget = {
  id: string;
  indexTag: string;      // e.g. "01"
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
  vibe: keyof typeof VIBES;
  label: string;
  value: string;         // e.g. "6,421"
  unit?: string;         // e.g. "KG", "ML", "MS"
  statusColor?: string;  // e.g. "#FF9F0A" for HRV dot
};

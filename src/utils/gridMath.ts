import { CELLS_PER_MAJOR, MAJOR_COLS, Widget } from "../constants/grid";

export const TOTAL_COLS = MAJOR_COLS * CELLS_PER_MAJOR;

/**
 * Checks if a rectangle (col, row, colSpan, rowSpan) fits within horizontal
 * grid bounds and doesn't overlap any other widget.
 */
export function canPlaceWidget(
  widgets: Widget[],
  col: number,
  row: number,
  colSpan: number,
  rowSpan: number,
  ignoreId?: string
): boolean {
  // Bounds check
  if (col < 0 || row < 0 || col + colSpan > TOTAL_COLS) {
    return false;
  }

  // AABB collision check against all other widgets
  for (const w of widgets) {
    if (w.id === ignoreId) continue;

    const overlapsX = col < w.col + w.colSpan && col + colSpan > w.col;
    const overlapsY = row < w.row + w.rowSpan && row + rowSpan > w.row;

    if (overlapsX && overlapsY) {
      return false;
    }
  }

  return true;
}

/**
 * Scans top-to-bottom, left-to-right for the first open slot that fits.
 * Useful when dropping a brand new widget from the Component Maker.
 */
export function findNextAvailableSlot(
  widgets: Widget[],
  colSpan: number,
  rowSpan: number
): { col: number; row: number } {
  let row = 0;
  while (true) {
    for (let col = 0; col <= TOTAL_COLS - colSpan; col++) {
      if (canPlaceWidget(widgets, col, row, colSpan, rowSpan)) {
        return { col, row };
      }
    }
    row++;
  }
}
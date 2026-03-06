/**
 * Flow geometry computation for inline SVG layout.
 *
 * Computes column counts, row widths, and dynamic SVG coordinates
 * used by the inline flow line system. Phase 2 scope: single grid only
 * (no gridMain parameter; that comes in Phase 3).
 */

export interface FlowGeometry {
  numCols: number;
  rowMaxWidth: number;
}

/**
 * Compute the flow geometry based on whether individual entities are present.
 *
 * @param hasIndividuals - Whether the layout includes individual entity columns
 * @returns FlowGeometry with column count and maximum row width
 */
export function computeFlowGeometry(hasIndividuals: boolean): FlowGeometry {
  const numCols = hasIndividuals ? 4 : 3;
  const rowMaxWidth = numCols * 140 - 60;
  return { numCols, rowMaxWidth };
}

/**
 * Compute dynamic SVG coordinates from actual row width and column count.
 *
 * These values are used in SVG path `d` attributes to make flow lines
 * responsive to the card's rendered width.
 *
 * @param actualRowWidth - The measured row width in pixels (may be 0 on first render)
 * @param numCols - Number of columns in the layout
 * @returns Object with gap, reach, and line length values in pixels
 */
export function computeFlowCoords(
  actualRowWidth: number,
  numCols: number,
): {
  gapBetweenCircles: number;
  leftReach: number;
  rightReach: number;
  straightLineLength: number;
} {
  const gapBetweenCircles =
    numCols > 1 ? (actualRowWidth - numCols * 80) / (numCols - 1) : 0;
  const leftReach = -(gapBetweenCircles + 40);
  const rightReach = 80 + gapBetweenCircles + 40;
  const straightLineLength = rightReach - leftReach;
  return { gapBetweenCircles, leftReach, rightReach, straightLineLength };
}

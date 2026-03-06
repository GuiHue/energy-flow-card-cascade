/**
 * Flow geometry computation for inline SVG layout.
 *
 * Computes column counts, row widths, and dynamic SVG coordinates
 * used by the inline flow line system.
 *
 * Phase 2 scope: single grid (hasGridMain=false).
 * Phase 3 MK8: hasGridMain=true expands to 5-6 columns.
 */

export interface FlowGeometry {
  numCols: number;
  rowMaxWidth: number;
}

/**
 * Compute the flow geometry based on grid topology and individual entities.
 *
 * Column layout:
 * - hasGridMain=false, hasIndividuals=false → 3 cols (standard, no extras)
 * - hasGridMain=false, hasIndividuals=true  → 4 cols (standard + individuals)
 * - hasGridMain=true,  hasIndividuals=false → 5 cols (MK8 intermediate)
 * - hasGridMain=true,  hasIndividuals=true  → 6 cols (MK8 full)
 *
 * @param hasGridMain    - Whether the layout includes a gridMain meter column (MK8)
 * @param hasIndividuals - Whether the layout includes individual entity columns
 * @returns FlowGeometry with column count and maximum row width
 */
export function computeFlowGeometry(hasGridMain: boolean, hasIndividuals: boolean): FlowGeometry {
  const baseCols = hasGridMain ? 5 : 3;
  const numCols = baseCols + (hasIndividuals ? 1 : 0);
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

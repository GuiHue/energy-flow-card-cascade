import { describe, expect, test } from "@jest/globals";

import {
  computeFlowGeometry,
  computeFlowCoords,
  FlowGeometry,
} from "../src/utils/computeFlowGeometry";

describe("computeFlowGeometry", () => {
  // Backward compat: original 1-arg behavior mapped to hasGridMain=false
  test("(false, false) returns numCols=3 and rowMaxWidth=360 (no gridMain, no individuals)", () => {
    const result: FlowGeometry = computeFlowGeometry(false, false);
    expect(result.numCols).toBe(3);
    expect(result.rowMaxWidth).toBe(360);
  });

  test("(false, true) returns numCols=4 and rowMaxWidth=500 (no gridMain, with individuals)", () => {
    const result: FlowGeometry = computeFlowGeometry(false, true);
    expect(result.numCols).toBe(4);
    expect(result.rowMaxWidth).toBe(500);
  });

  // MK8 cases: hasGridMain=true adds a base column
  test("(true, false) returns numCols=5 and rowMaxWidth=640 (gridMain, no individuals)", () => {
    const result: FlowGeometry = computeFlowGeometry(true, false);
    expect(result.numCols).toBe(5);
    expect(result.rowMaxWidth).toBe(640);
  });

  test("(true, true) returns numCols=6 and rowMaxWidth=780 (gridMain + individuals)", () => {
    const result: FlowGeometry = computeFlowGeometry(true, true);
    expect(result.numCols).toBe(6);
    expect(result.rowMaxWidth).toBe(780);
  });

  test("rowMaxWidth follows formula numCols * 140 - 60 for all combinations", () => {
    const combos: [boolean, boolean][] = [
      [false, false],
      [false, true],
      [true, false],
      [true, true],
    ];
    for (const [hasGridMain, hasIndividuals] of combos) {
      const result = computeFlowGeometry(hasGridMain, hasIndividuals);
      expect(result.rowMaxWidth).toBe(result.numCols * 140 - 60);
    }
  });
});

describe("computeFlowCoords", () => {
  test("width=360, cols=3 returns correct coordinates", () => {
    const result = computeFlowCoords(360, 3);
    // gapBetweenCircles = (360 - 3*80) / (3-1) = (360-240)/2 = 60
    expect(result.gapBetweenCircles).toBe(60);
    // leftReach = -(60 + 40) = -100
    expect(result.leftReach).toBe(-100);
    // rightReach = 80 + 60 + 40 = 180
    expect(result.rightReach).toBe(180);
    // straightLineLength = 180 - (-100) = 280
    expect(result.straightLineLength).toBe(280);
  });

  test("width=500, cols=4 returns correct coordinates", () => {
    const result = computeFlowCoords(500, 4);
    // gapBetweenCircles = (500 - 4*80) / (4-1) = (500-320)/3 = 60
    expect(result.gapBetweenCircles).toBe(60);
    // leftReach = -(60 + 40) = -100
    expect(result.leftReach).toBe(-100);
    // rightReach = 80 + 60 + 40 = 180
    expect(result.rightReach).toBe(180);
    // straightLineLength = 180 - (-100) = 280
    expect(result.straightLineLength).toBe(280);
  });

  test("width=640, cols=5 returns correct coordinates (MK8 without individuals)", () => {
    const result = computeFlowCoords(640, 5);
    // gapBetweenCircles = (640 - 5*80) / (5-1) = (640-400)/4 = 60
    expect(result.gapBetweenCircles).toBe(60);
    expect(result.leftReach).toBe(-100);
    expect(result.rightReach).toBe(180);
    expect(result.straightLineLength).toBe(280);
  });

  test("width=780, cols=6 returns correct coordinates (full MK8)", () => {
    const result = computeFlowCoords(780, 6);
    // gapBetweenCircles = (780 - 6*80) / (6-1) = (780-480)/5 = 60
    expect(result.gapBetweenCircles).toBe(60);
    expect(result.leftReach).toBe(-100);
    expect(result.rightReach).toBe(180);
    expect(result.straightLineLength).toBe(280);
  });

  test("width=0 edge case computes mathematically (caller handles fallback)", () => {
    const result = computeFlowCoords(0, 3);
    // gapBetweenCircles = (0 - 3*80) / (3-1) = -240/2 = -120
    expect(result.gapBetweenCircles).toBe(-120);
    // leftReach = -(-120 + 40) = 80
    expect(result.leftReach).toBe(80);
    // rightReach = 80 + (-120) + 40 = 0
    expect(result.rightReach).toBe(0);
    // straightLineLength = 0 - 80 = -80
    expect(result.straightLineLength).toBe(-80);
  });

  test("single column (numCols=1) returns gapBetweenCircles=0", () => {
    const result = computeFlowCoords(80, 1);
    expect(result.gapBetweenCircles).toBe(0);
    expect(result.leftReach).toBe(-40);
    expect(result.rightReach).toBe(120);
    expect(result.straightLineLength).toBe(160);
  });
});

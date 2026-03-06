import { describe, expect, test } from "@jest/globals";

import {
  computeFlowGeometry,
  computeFlowCoords,
  FlowGeometry,
} from "../src/utils/computeFlowGeometry";

describe("computeFlowGeometry", () => {
  test("returns numCols=3 and rowMaxWidth=360 when hasIndividuals is false", () => {
    const result: FlowGeometry = computeFlowGeometry(false);
    expect(result.numCols).toBe(3);
    expect(result.rowMaxWidth).toBe(360);
  });

  test("returns numCols=4 and rowMaxWidth=500 when hasIndividuals is true", () => {
    const result: FlowGeometry = computeFlowGeometry(true);
    expect(result.numCols).toBe(4);
    expect(result.rowMaxWidth).toBe(500);
  });

  test("rowMaxWidth follows formula numCols * 140 - 60", () => {
    const noIndiv = computeFlowGeometry(false);
    expect(noIndiv.rowMaxWidth).toBe(noIndiv.numCols * 140 - 60);

    const withIndiv = computeFlowGeometry(true);
    expect(withIndiv.rowMaxWidth).toBe(withIndiv.numCols * 140 - 60);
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

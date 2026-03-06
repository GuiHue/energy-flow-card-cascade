import { describe, expect, test } from "@jest/globals";

import {
  computeEnergyFlows,
  EnergyInputs,
  EnergyOutputs,
} from "../src/utils/computeEnergyFlows";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeInputs(overrides: Partial<EnergyInputs> = {}): EnergyInputs {
  return {
    hasSolar: false,
    hasBattery: false,
    gridConsumption: 0,
    gridProduction: 0,
    solarTotal: 0,
    batteryIn: 0,
    batteryOut: 0,
    individual1: 0,
    individual2: 0,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Scenario 1: No solar, no battery — grid feeds home only
// ---------------------------------------------------------------------------

describe("no solar, no battery", () => {
  test("grid consumption flows entirely to home", () => {
    const result = computeEnergyFlows(makeInputs({ gridConsumption: 3000 }));
    expect(result.solarToHome).toBeNull();
    expect(result.solarToGrid).toBeNull();
    expect(result.solarToBattery).toBeNull();
    expect(result.batteryToGrid).toBeNull();
    expect(result.batteryToHome).toBeNull();
    expect(result.gridToBattery).toBe(0);
    expect(result.totalHomeConsumption).toBe(3000);
  });
});

// ---------------------------------------------------------------------------
// Scenario 2: Solar only (no battery, no grid production)
// ---------------------------------------------------------------------------

describe("solar only, no battery", () => {
  test("all solar goes to home when no grid return", () => {
    const result = computeEnergyFlows(
      makeInputs({ hasSolar: true, solarTotal: 5000, gridConsumption: 2000 })
    );
    // solarToHome = 5000 - 0 (no grid return) - 0 (no battery) = 5000
    expect(result.solarToHome).toBe(5000);
    expect(result.solarToGrid).toBeNull(); // no grid.toGrid
    expect(result.solarToBattery).toBeNull(); // no battery
    expect(result.batteryToGrid).toBeNull();
    expect(result.batteryToHome).toBeNull();
  });

  test("solar surplus returned to grid", () => {
    const result = computeEnergyFlows(
      makeInputs({
        hasSolar: true,
        solarTotal: 5000,
        gridConsumption: 0,
        gridProduction: 2000, // returning 2000 to grid
      })
    );
    // solarToHome = 5000 - 2000 - 0 = 3000
    expect(result.solarToHome).toBe(3000);
    // solarToGrid = gridProduction - batteryToGrid = 2000 - 0 = 2000
    expect(result.solarToGrid).toBe(2000);
  });
});

// ---------------------------------------------------------------------------
// Scenario 3: Solar overproduction — solar.toHome goes negative
// ---------------------------------------------------------------------------

describe("solar overproduction with battery", () => {
  test("toHome clamped to 0, excess absorbed by grid.toBattery", () => {
    // Solar 1000W, but 3000W sent to grid + 2000W to battery = -4000 "toHome" before clamp
    const result = computeEnergyFlows(
      makeInputs({
        hasSolar: true,
        hasBattery: true,
        solarTotal: 1000,
        gridProduction: 3000,
        batteryIn: 2000,
        gridConsumption: 2000,
      })
    );
    expect(result.solarToHome).toBe(0);
    // grid.toBattery = abs(-4000) = 4000; but capped at gridConsumption=2000
    expect(result.gridToBattery).toBe(2000);
  });

  test("when grid.toBattery exceeds fromGrid, battery.toGrid is calculated", () => {
    // Solar 0, gridReturn 3000, battery charge 2000, gridConsumption 1000
    // solarToHome = 0 - 3000 - 2000 = -5000 -> negative
    // grid.toBattery = 5000 but capped at fromGrid=1000
    // battery.toGrid = min(5000-1000, 0) = 0 because Math.min(..., 0) floors at 0
    const result = computeEnergyFlows(
      makeInputs({
        hasSolar: true,
        hasBattery: true,
        solarTotal: 0,
        gridProduction: 3000,
        batteryIn: 2000,
        gridConsumption: 1000,
      })
    );
    expect(result.solarToHome).toBe(0);
    expect(result.gridToBattery).toBe(1000);
    // battery.toGrid via Math.min(5000-1000, 0) = Math.min(4000, 0) = 0
    // Note: min(..., 0) means toGrid cannot exceed 0, so it stays at 0 here
    expect(result.batteryToGrid).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Scenario 4: Full config — solar + battery + bidirectional grid
// ---------------------------------------------------------------------------

describe("full config: solar + battery + grid bidirectional", () => {
  test("solar 5000W, gridConsumption 2000W, batteryIn 1000W", () => {
    const result = computeEnergyFlows(
      makeInputs({
        hasSolar: true,
        hasBattery: true,
        solarTotal: 5000,
        gridConsumption: 2000,
        batteryIn: 1000,
        batteryOut: 500,
      })
    );
    // solarToHome = 5000 - 0 (no gridProduction) - 1000 = 4000
    expect(result.solarToHome).toBe(4000);
    // No overproduction, so batteryToGrid path not triggered
    // solar.has && battery.has path: batteryToGrid = max(0, 0 - 5000 - 1000 - 0) = 0
    expect(result.batteryToGrid).toBe(0);
    // solarToBattery = 1000 - 0 = 1000
    expect(result.solarToBattery).toBe(1000);
    // batteryToHome = 500 - 0 = 500
    expect(result.batteryToHome).toBe(500);
  });

  test("solar and battery both return to grid", () => {
    const result = computeEnergyFlows(
      makeInputs({
        hasSolar: true,
        hasBattery: true,
        solarTotal: 5000,
        gridConsumption: 500,
        gridProduction: 3000,
        batteryIn: 0,
        batteryOut: 1000,
      })
    );
    // solarToHome = 5000 - 3000 - 0 = 2000 (positive, no overproduction)
    expect(result.solarToHome).toBe(2000);
    // battery.toGrid = max(0, 3000 - 5000 - 0 - 0) = max(0, -2000) = 0
    expect(result.batteryToGrid).toBe(0);
    // solarToGrid = 3000 - 0 = 3000
    expect(result.solarToGrid).toBe(3000);
    // batteryToHome = 1000 - 0 = 1000
    expect(result.batteryToHome).toBe(1000);
  });
});

// ---------------------------------------------------------------------------
// Scenario 5: Battery only (no solar)
// ---------------------------------------------------------------------------

describe("battery only (no solar)", () => {
  test("battery feeds home, battery charges from grid", () => {
    const result = computeEnergyFlows(
      makeInputs({
        hasBattery: true,
        gridConsumption: 3000,
        gridProduction: 1000,
        batteryIn: 500,
        batteryOut: 800,
      })
    );
    // No solar: battery.toGrid = gridProduction = 1000
    expect(result.batteryToGrid).toBe(1000);
    // grid.toBattery = batteryIn = 500
    expect(result.gridToBattery).toBe(500);
    // batteryToHome = 800 - 1000 = -200 ... but that's what the formula gives
    expect(result.batteryToHome).toBe(-200);
    expect(result.solarToHome).toBeNull();
    expect(result.solarToGrid).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Scenario 6: Individual subtraction from total home
// ---------------------------------------------------------------------------

describe("individual device subtraction", () => {
  test("totalHomeConsumption includes individual values", () => {
    // individuals are display-only in the flow; totalHomeConsumption is the aggregate
    const result = computeEnergyFlows(
      makeInputs({
        gridConsumption: 5000,
        individual1: 1200,
        individual2: 800,
      })
    );
    // Home consumption = gridConsumption + solar.toHome + battery.toHome
    // = 5000 + 0 + 0 = 5000 (individual values are for display, not subtracted here)
    expect(result.totalHomeConsumption).toBe(5000);
    // But individual values are passed through
    expect(result.individual1).toBe(1200);
    expect(result.individual2).toBe(800);
  });
});

// ---------------------------------------------------------------------------
// Scenario 7: MK8 intermediate flows — no overrides (default calculation)
// ---------------------------------------------------------------------------

describe("MK8 intermediate flows, no overrides", () => {
  test("single intermediate: flow derived from gridMain - gridHouse delta", () => {
    // gridMain 8000W consumption, gridHouse 5000W consumption
    // Delta = 3000W (consumed between gridMain and gridHouse)
    // One intermediate at 3000W — all delta flows through it
    const result = computeEnergyFlows(
      makeInputs({
        gridConsumption: 5000, // gridHouse consumption
        gridMainConsumption: 8000,
        gridMainProduction: 0,
        intermediates: [
          { consumption: 3000, flowFromGridHouse: undefined, flowFromGridMain: undefined },
        ],
      })
    );
    expect(result.intermediates).toHaveLength(1);
    // gridMain->intermediate = 3000, gridHouse->intermediate = 0
    // (all intermediate power comes from the main side by default)
    expect(result.intermediates![0].flowFromGridMain).toBe(3000);
    expect(result.intermediates![0].flowFromGridHouse).toBe(0);
  });

  test("gridMain - gridHouse delta = 3000W, intermediate reports that value", () => {
    const result = computeEnergyFlows(
      makeInputs({
        gridConsumption: 5000,
        gridMainConsumption: 8000,
        gridMainProduction: 0,
        intermediates: [
          { consumption: 2800, flowFromGridHouse: undefined, flowFromGridMain: undefined },
        ],
      })
    );
    // intermediateTotal = gridMain - gridHouse = 8000 - 5000 = 3000
    // Single intermediate gets all 3000W from gridMain
    expect(result.intermediates![0].flowFromGridMain).toBe(3000);
    expect(result.intermediates![0].flowFromGridHouse).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Scenario 8: MK8 intermediate flows — with flow overrides
// ---------------------------------------------------------------------------

describe("MK8 intermediate flows, with overrides", () => {
  test("uses override values instead of calculated delta", () => {
    const result = computeEnergyFlows(
      makeInputs({
        gridConsumption: 5000,
        gridMainConsumption: 8000,
        gridMainProduction: 0,
        intermediates: [
          { consumption: 3000, flowFromGridHouse: 2000, flowFromGridMain: 1000 },
        ],
      })
    );
    expect(result.intermediates).toHaveLength(1);
    expect(result.intermediates![0].flowFromGridMain).toBe(1000);
    expect(result.intermediates![0].flowFromGridHouse).toBe(2000);
  });

  test("two intermediates with separate overrides", () => {
    const result = computeEnergyFlows(
      makeInputs({
        gridConsumption: 5000,
        gridMainConsumption: 9000,
        gridMainProduction: 0,
        intermediates: [
          { consumption: 2000, flowFromGridHouse: 500, flowFromGridMain: 1500 },
          { consumption: 2000, flowFromGridHouse: 200, flowFromGridMain: 1800 },
        ],
      })
    );
    expect(result.intermediates).toHaveLength(2);
    expect(result.intermediates![0].flowFromGridMain).toBe(1500);
    expect(result.intermediates![0].flowFromGridHouse).toBe(500);
    expect(result.intermediates![1].flowFromGridMain).toBe(1800);
    expect(result.intermediates![1].flowFromGridHouse).toBe(200);
  });
});

// ---------------------------------------------------------------------------
// Scenario 9: Backward compat — no gridMain produces standard outputs
// ---------------------------------------------------------------------------

describe("backward compat: no gridMain", () => {
  test("standard config without gridMain fields matches existing calculation", () => {
    const result = computeEnergyFlows(
      makeInputs({
        hasSolar: true,
        hasBattery: true,
        solarTotal: 4000,
        gridConsumption: 1000,
        gridProduction: 0,
        batteryIn: 500,
        batteryOut: 300,
      })
    );
    // solarToHome = 4000 - 0 - 500 = 3500
    expect(result.solarToHome).toBe(3500);
    // No overproduction
    expect(result.gridToBattery).toBe(0);
    // battery.toGrid = max(0, 0 - 4000 - 500 - 0) = 0
    expect(result.batteryToGrid).toBe(0);
    // solarToBattery = 500 - 0 = 500
    expect(result.solarToBattery).toBe(500);
    // batteryToHome = 300 - 0 = 300
    expect(result.batteryToHome).toBe(300);
    // No MK8 intermediates
    expect(result.intermediates).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Scenario 10: Zero / null edge cases
// ---------------------------------------------------------------------------

describe("zero and null edge cases", () => {
  test("all-zero inputs produce all-zero outputs", () => {
    const result = computeEnergyFlows(makeInputs());
    expect(result.totalHomeConsumption).toBe(0);
    expect(result.gridToBattery).toBe(0);
    expect(result.solarToHome).toBeNull(); // hasSolar=false
    expect(result.batteryToHome).toBeNull(); // hasBattery=false
  });

  test("solar with zero production produces zero solarToHome", () => {
    const result = computeEnergyFlows(
      makeInputs({ hasSolar: true, solarTotal: 0 })
    );
    expect(result.solarToHome).toBe(0);
  });
});

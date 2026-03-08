/**
 * Pure energy calculation functions for energy-flow-card-cascade.
 *
 * Extracted from the render() energy calculation chain (lines 770-818 in the main card)
 * to enable comprehensive unit testing and to support MK8 intermediate consumer calculations.
 *
 * Phase 3 plan: wire computeEnergyFlows into render() to replace the inline chain.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Per-intermediate config with optional flow override sensors.
 * When flowFromGridHouse / flowFromGridMain are provided, those sensor values
 * are used directly instead of the calculated gridMain-gridHouse delta.
 */
export interface IntermediateInput {
  /** Measured consumption of this intermediate consumer (display only, not forced-balanced) */
  consumption: number;
  /** Override: energy flowing from gridHouse to this intermediate. undefined = calculate */
  flowFromGridHouse: number | undefined;
  /** Override: energy flowing from gridMain to this intermediate. undefined = calculate */
  flowFromGridMain: number | undefined;
}

/**
 * Computed per-intermediate output flows.
 */
export interface IntermediateOutput {
  /** Energy flowing to this intermediate from gridHouse side */
  flowFromGridHouse: number;
  /** Energy flowing to this intermediate from gridMain side */
  flowFromGridMain: number;
}

/**
 * Inputs to computeEnergyFlows.
 *
 * All watt-based values are numeric (W or Wh depending on config).
 * hasSolar / hasBattery gates correspond to whether those entities are configured.
 */
export interface EnergyInputs {
  hasSolar: boolean;
  hasBattery: boolean;

  /** Grid consumption (energy coming FROM grid to home/battery). Always >= 0. */
  gridConsumption: number;
  /** Grid production / return-to-grid (energy going TO grid). >= 0. */
  gridProduction: number;

  /** Total solar production. >= 0. */
  solarTotal: number;

  /** Battery charging rate (grid/solar -> battery). >= 0. */
  batteryIn: number;
  /** Battery discharging rate (battery -> home/grid). >= 0. */
  batteryOut: number;

  /** Individual consumer 1 state (display only). */
  individual1: number;
  /** Individual consumer 2 state (display only). */
  individual2: number;

  // ---- MK8-specific (optional) ----

  /** gridMain consumption (energy coming from transmission network). */
  gridMainConsumption?: number;
  /** gridMain production (energy returned to transmission network). */
  gridMainProduction?: number;

  /** Intermediate consumers between gridMain and gridHouse (max 2). */
  intermediates?: IntermediateInput[];
}

/**
 * Outputs from computeEnergyFlows.
 *
 * Null means "not applicable" (entity not configured / no flow).
 * 0 means "entity configured but no flow right now".
 */
export interface EnergyOutputs {
  /** W from solar going to home. Null when hasSolar=false. */
  solarToHome: number | null;
  /** W from solar going to grid. Null when no solar or no grid return. */
  solarToGrid: number | null;
  /** W from solar going to battery. Null when no solar or no battery. */
  solarToBattery: number | null;

  /** W from grid going to battery. 0 when neither solar+battery nor plain battery. */
  gridToBattery: number;

  /** W from battery going to grid. Null when hasBattery=false. */
  batteryToGrid: number | null;
  /** W from battery going to home. Null when hasBattery=false. */
  batteryToHome: number | null;

  /** Total home consumption (grid + solarToHome + batteryToHome). */
  totalHomeConsumption: number;

  /** Pass-through of individual device states for consumers of this function. */
  individual1: number;
  individual2: number;

  /** Computed per-intermediate flow outputs (MK8 only). */
  intermediates?: IntermediateOutput[];
}

// ---------------------------------------------------------------------------
// Implementation
// ---------------------------------------------------------------------------

/**
 * Compute all energy flow values from raw sensor inputs.
 *
 * This is a pure function — no side effects, no DOM access, no HA state reads.
 * It ports the exact logic from energy-flow-card-cascade.ts lines 770-818 and
 * extends it for MK8 intermediate consumer flows.
 *
 * @param inputs - Raw sensor values and flags from the card's entity configuration
 * @returns Computed flow values ready for rendering
 */
export function computeEnergyFlows(inputs: EnergyInputs): EnergyOutputs {
  const {
    hasSolar,
    hasBattery,
    gridConsumption,
    gridProduction,
    solarTotal,
    batteryIn,
    batteryOut,
    individual1,
    individual2,
    gridMainConsumption,
    gridMainProduction,
    intermediates,
  } = inputs;

  // ------------------------------------------------------------------
  // Mutable working variables mirroring the card's state objects
  // (kept as locals so this function remains pure)
  // ------------------------------------------------------------------

  let solarToHome: number | null = null;
  let solarToGrid: number | null = null;
  let solarToBattery: number | null = null;

  // grid.state values
  let gridFromGrid = gridConsumption;
  let gridToGrid = gridProduction;
  let gridToBattery = 0;

  // battery.state values
  let batteryToBattery = batteryIn;
  let batteryFromBattery = batteryOut;
  let batteryToGrid: number | null = null;
  let batteryToHome: number | null = null;

  // ------------------------------------------------------------------
  // Port of lines 771-817 from energy-flow-card-cascade.ts
  // ------------------------------------------------------------------

  // Solar to home
  if (hasSolar) {
    solarToHome = solarTotal - gridToGrid - batteryToBattery;
  }

  // Battery to grid / grid to battery when solar goes "negative"
  if (solarToHome !== null && solarToHome < 0) {
    if (hasBattery) {
      gridToBattery = Math.abs(solarToHome);
      if (gridToBattery > gridFromGrid) {
        batteryToGrid = Math.min(gridToBattery - gridFromGrid, 0);
        gridToBattery = gridFromGrid;
      }
    }
    solarToHome = 0;
  }

  // Solar & battery together
  if (hasSolar && hasBattery) {
    if (!batteryToGrid) {
      batteryToGrid = Math.max(
        0,
        (gridToGrid || 0) - (solarTotal || 0) - (batteryToBattery || 0) - (gridToBattery || 0),
      );
    }
    solarToBattery = batteryToBattery - gridToBattery;
  } else if (!hasSolar && hasBattery) {
    // Battery only: grid return comes from battery, battery charge comes from grid
    batteryToGrid = gridToGrid;
    gridToBattery = batteryToBattery;
  }

  // Solar to grid
  if (hasSolar && gridToGrid) {
    solarToGrid = gridToGrid - (batteryToGrid ?? 0);
  }

  // Battery to home
  if (hasBattery) {
    batteryToHome = batteryFromBattery - (batteryToGrid ?? 0);
  }

  // ------------------------------------------------------------------
  // Total home consumption
  // ------------------------------------------------------------------

  const totalHomeConsumption = Math.max(
    gridFromGrid - gridToBattery + (solarToHome ?? 0) + (batteryToHome ?? 0),
    0,
  );

  // ------------------------------------------------------------------
  // MK8 intermediate consumer flows
  // ------------------------------------------------------------------

  let intermediateOutputs: IntermediateOutput[] | undefined;

  if (intermediates && intermediates.length > 0 && gridMainConsumption !== undefined) {
    // Default calculation: total intermediate power = gridMain - gridHouse delta
    const gridHouseConsumption = gridFromGrid;
    const gridMainNet = (gridMainConsumption ?? 0) - (gridMainProduction ?? 0);
    const intermediateTotal = gridMainNet - gridHouseConsumption;

    intermediateOutputs = intermediates.map((interm) => {
      // If override sensors are provided, use them directly
      if (interm.flowFromGridHouse !== undefined && interm.flowFromGridMain !== undefined) {
        return {
          flowFromGridHouse: interm.flowFromGridHouse,
          flowFromGridMain: interm.flowFromGridMain,
        };
      }

      // Default: all intermediate power comes from the gridMain side
      // (single-intermediate case: all of the delta; multi-intermediate: full delta per slot)
      return {
        flowFromGridMain: Math.max(intermediateTotal, 0),
        flowFromGridHouse: 0,
      };
    });
  }

  // ------------------------------------------------------------------
  // Return
  // ------------------------------------------------------------------

  return {
    solarToHome,
    solarToGrid,
    solarToBattery,
    gridToBattery,
    batteryToGrid,
    batteryToHome,
    totalHomeConsumption,
    individual1,
    individual2,
    ...(intermediateOutputs !== undefined ? { intermediates: intermediateOutputs } : {}),
  };
}

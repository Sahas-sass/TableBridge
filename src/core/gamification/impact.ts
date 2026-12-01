// Impact conversion factors. These are ASSUMPTIONS for the prototype.
// Before the report, replace each with a cited source or keep the "assumption" label.

export const IMPACT_FACTORS = {
  /** kg CO2e avoided per kg of food not landfilled. ASSUMPTION, needs citation. */
  co2ePerKgFood: 2.5,
} as const;

export function co2Avoided(kgFood: number): number {
  return Math.round(kgFood * IMPACT_FACTORS.co2ePerKgFood * 10) / 10;
}

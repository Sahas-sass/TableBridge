// Impact conversion factor. A global average used as an estimate, not a measurement of this food.

export const IMPACT_FACTORS = {
  /** FAO (2013): 3.3 Gt CO2e / 1.3 Gt edible food wasted = about 2.5 kg CO2e per kg. */
  co2ePerKgFood: 2.5,
} as const;

export function co2Avoided(kgFood: number): number {
  return Math.round(kgFood * IMPACT_FACTORS.co2ePerKgFood * 10) / 10;
}

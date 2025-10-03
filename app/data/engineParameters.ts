export const defaultEngineParameters = {
  numberOfSimulations: 15000,
  assumedAnnualInflationRate: 0.06,
  conservativeAnnualReturn: 0.08,
  conservativeAnnualVolatility: 0.06,
  moderateAnnualReturn: 0.12,
  moderateAnnualVolatility: 0.15,
  aggressiveAnnualReturn: 0.16,
  aggressiveAnnualVolatility: 0.22,
} as const;

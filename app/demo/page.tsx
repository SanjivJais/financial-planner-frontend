// demo page to illustrate the what-if scenario runner

"use client";
import { useState } from "react";

export default function ScenarioRunner() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runScenario = async () => {
    setLoading(true);
    setResult(null);

    const payload = {
      goals: [
        {
          goalName: "Land Purchase",
          targetAmountCurrentValue: 1500000,
          targetYear: 2030,
        },
        {
          goalName: "Comfortable Retirement",
          targetAmountCurrentValue: 10000000,
          targetYear: 2050,
        },
      ],
      scenarioParameters: {
        birthYear: 2004,
        currentSavings: 100000,
        monthlyNewInvestment: 20000,
        yearlyIncreaseInInvestment: 5,
        riskProfile: {
          conservativePercent: 30,
          moderatePercent: 50,
          aggressivePercent: 20,
        },
      },
      engineParameters: {
        numberOfSimulations: 15000,
        assumedAnnualInflationRate: 0.06,
        conservativeAnnualReturn: 0.08,
        conservativeAnnualVolatility: 0.06,
        moderateAnnualReturn: 0.12,
        moderateAnnualVolatility: 0.15,
        aggressiveAnnualReturn: 0.16,
        aggressiveAnnualVolatility: 0.22,
      },
    };

    try {
      const res = await fetch("/api/run-scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      alert("Error running scenario");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={runScenario} disabled={loading}>
        {loading ? "Running..." : "Run Scenario"}
      </button>
      {result && <pre>{JSON.stringify(result, null, 2)}</pre>}
    </div>
  );
}

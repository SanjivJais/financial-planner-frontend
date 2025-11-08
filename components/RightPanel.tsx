"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import WhatIfSheet from "./WhatIfSheet"
import { useEffect, useState } from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function RightPanel({
  planData,
  scenarioIndex = 0,
  onAnalysisComplete,
}: any) {
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [userAge, setUserAge] = useState<number | null>(null)

  const handleRunAnalysis = () => {
    setIsSheetOpen(true)
  }

  const currentScenario = planData?.scenarios?.[scenarioIndex]
  const scenarioParams = currentScenario?.scenarioParameters

  // Calculate median outcome at the last year
  const medianPath = currentScenario?.scenarioResult?.percentilePath?.median
  const lastYearMedian = medianPath?.[medianPath.length - 1]?.value || 0

  // Calculate 5th and 95th percentile range
  const fifthPercentilePath =
    currentScenario?.scenarioResult?.percentilePath?.fifthPercentile
  const ninetyFifthPercentilePath =
    currentScenario?.scenarioResult?.percentilePath?.ninetyFifthPercentile
  const lastYear5th =
    fifthPercentilePath?.[fifthPercentilePath.length - 1]?.value || 0
  const lastYear95th =
    ninetyFifthPercentilePath?.[ninetyFifthPercentilePath.length - 1]?.value ||
    0

  const formatCurrency = (value: any) => {
    // Handle very large numbers and scientific notation properly
    if (value >= 1e15) return `NPR ${(value / 1e15).toFixed(2)} Quadrillion`
    if (value >= 1e12) return `NPR ${(value / 1e12).toFixed(2)} Trillion`
    if (value >= 1e9) return `NPR ${(value / 1e9).toFixed(2)} Billion`
    if (value >= 1e7) return `NPR ${(value / 1e7).toFixed(2)} Crore`
    if (value >= 1e5) return `NPR ${(value / 1e5).toFixed(2)} Lakh`
    if (value >= 1e3) return `NPR ${(value / 1e3).toFixed(0)}K`
    return `NPR ${Math.round(value).toLocaleString()}`
  }

  useEffect(() => {
    const birth = parseInt(localStorage.getItem("birthYear") || "")
    const lastYear = medianPath?.[medianPath.length - 1]?.year
    if (birth && lastYear) {
      setUserAge(lastYear - birth)
    }
  }, [medianPath])

  return (
    <div className="space-y-6">
      {/* Projected Wealth */}
      <Card className="bg-[#F6F6F6]">
        <CardHeader className="">
          <CardTitle className="text-lg font-bold">
            Projected Wealth in{" "}
            {medianPath?.[medianPath.length - 1]?.year || "N/A"}
          </CardTitle>
          {/* <p className="text-sm text-muted-foreground">
            {lastYearMedian > 0 ? `Age: ${userAge}` : "N/A"}
          </p> */}
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="text-2xl font-bold text-primary">
              <span className="text-yellow-600">
                {formatCurrency(lastYearMedian)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Median Outcome</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Likely Range (5th - 95th percentile)
              </span>
            </div>
            <div className="text-sm">
              <span className="font-medium">
                {formatCurrency(lastYear5th)} - {formatCurrency(lastYear95th)}
              </span>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="pt-3 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="text-center p-2 bg-red-50 rounded">
                <div className="font-semibold text-red-600">Worst Case</div>
                <div className="text-red-700">
                  {formatCurrency(lastYear5th)}
                </div>
              </div>
              <div className="text-center p-2 bg-green-50 rounded">
                <div className="font-semibold text-green-600">Best Case</div>
                <div className="text-green-700">
                  {formatCurrency(lastYear95th)}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scenario Parameters */}
      <Card className="bg-[#F6F6F6]">
        <CardHeader>
          <CardTitle className="text-lg">
            {currentScenario?.scenarioTitle || "Scenario parameters"}
          </CardTitle>
          {currentScenario?.scenarioDescription && (
            <p className="text-sm text-muted-foreground">
              {currentScenario.scenarioDescription}
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Current savings
              </span>
              <span className="text-sm font-medium">
                {formatCurrency(scenarioParams?.currentSavings || 0)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Monthly new investment
              </span>
              <span className="text-sm font-medium">
                {formatCurrency(scenarioParams?.monthlyNewInvestment || 0)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Yearly increase in investment
              </span>
              <span className="text-sm font-medium">
                {scenarioParams?.yearlyIncreaseInInvestment || 0}%
              </span>
            </div>
          </div>

          {scenarioParams?.riskProfile && (
            <div className="pt-4 border-t">
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-muted-foreground">
                    Risk Profile
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Tooltip>
                      <TooltipTrigger>
                        <span className="text-sm underline">Conservative</span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Low risk, stable returns</p>
                      </TooltipContent>
                    </Tooltip>
                    <Badge variant="outline" className="text-xs">
                      {scenarioParams.riskProfile.conservativePercent}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <Tooltip>
                      <TooltipTrigger>
                        <span className="text-sm underline">Moderate</span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Balanced risk and return</p>
                      </TooltipContent>
                    </Tooltip>
                    <Badge variant="outline" className="text-xs">
                      {scenarioParams.riskProfile.moderatePercent}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <Tooltip>
                      <TooltipTrigger>
                        <span className="text-sm underline">Aggressive</span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>High risk, high potential returns</p>
                      </TooltipContent>
                    </Tooltip>
                    <Badge variant="outline" className="text-xs">
                      {scenarioParams.riskProfile.aggressivePercent}%
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          )}

          <Button
            className="w-full bg-[#382B04] text-white hover:bg-gray-600 mt-6"
            onClick={handleRunAnalysis}
          >
            Run What-If Analysis
          </Button>
        </CardContent>
      </Card>

      {/* What-If Analysis Sheet - Pass the current scenario data */}
      <WhatIfSheet
        isOpen={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        scenarioData={currentScenario}
        onAnalysisComplete={onAnalysisComplete}
      />
    </div>
  )
}

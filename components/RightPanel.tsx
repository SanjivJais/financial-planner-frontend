import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import WhatIfSheet from "./WhatIfSheet"
import { useState } from "react"

export default function RightPanel() {
  const [isSheetOpen, setIsSheetOpen] = useState(false)

  const handleRunAnalysis = () => {
    setIsSheetOpen(true)
  }
  return (
    <div className="space-y-6">
      {/* Projected Wealth */}
      <Card className="bg-[#F6F6F6]">
        <CardHeader>
          <CardTitle className="text-lg">
            Projected Wealth at Retirement
          </CardTitle>
          <p className="text-sm text-muted-foreground">Age 65</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="text-3xl font-bold text-primary"><span className="text-yellow-600">NPR 2.56 Cr</span></div>
            <p className="text-sm text-muted-foreground">Median Outcome</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Likely Range (5th - 95th percentile)
              </span>
            </div>
            <div className="text-sm">
              <span className="font-medium">NPR 95 Lakhs - NPR 8.5 Crore</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scenario Parameters */}
      <Card className="bg-[#F6F6F6]">
        <CardHeader>
          <CardTitle className="text-lg">Scenario parameters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Current savings
              </span>
              <span className="text-sm font-medium">NPR 1,000,000</span>
            </div>

            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Monthly new investment
              </span>
              <span className="text-sm font-medium">NPR 15,000</span>
            </div>

            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Yearly increase in investment
              </span>
              <span className="text-sm font-medium">6%</span>
            </div>
          </div>

          <div className="pt-4 border-t">
            <div className="space-y-3">
              <div>
                <span className="text-sm text-muted-foreground">
                  Risk Profile
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Conservative</span>
                  <Badge variant="outline" className="text-xs">
                    65%
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Moderate</span>
                  <Badge variant="outline" className="text-xs">
                    20%
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Aggressive</span>
                  <Badge variant="outline" className="text-xs">
                    15%
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <Button
            className="w-full bg-[#382B04] text-white hover:bg-gray-600 mt-6"
            onClick={handleRunAnalysis}
          >
            Run What-If Analysis
          </Button>
        </CardContent>
      </Card>
      {/* What-If Analysis Sheet */}
      <WhatIfSheet isOpen={isSheetOpen} onOpenChange={setIsSheetOpen} />
    </div>
  )
}

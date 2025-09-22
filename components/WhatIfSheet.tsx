import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import { Calculator, TrendingUp, Target, DollarSign, Percent, Calendar, X } from "lucide-react"

interface WhatIfSheetProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  scenarioData?: any
}

export default function WhatIfSheet({
  isOpen,
  onOpenChange,
  scenarioData
}: WhatIfSheetProps) {
  const [formData, setFormData] = useState({
    currentSavings: 0,
    monthlyNewInvestment: 0,
    yearlyIncreaseInInvestment: 0,
    conservativePercent: 30,
    moderatePercent: 50,
    aggressivePercent: 20,
    targetAge: 65,
    currentAge: 25
  })

  const [isDirty, setIsDirty] = useState(false)

  // Load scenario data when sheet opens
  useEffect(() => {
    if (scenarioData && isOpen) {
      const params = scenarioData.scenarioParameters
      setFormData({
        currentSavings: params?.currentSavings || 0,
        monthlyNewInvestment: params?.monthlyNewInvestment || 0,
        yearlyIncreaseInInvestment: params?.yearlyIncreaseInInvestment || 0,
        conservativePercent: params?.riskProfile?.conservativePercent || 30,
        moderatePercent: params?.riskProfile?.moderatePercent || 50,
        aggressivePercent: params?.riskProfile?.aggressivePercent || 20,
        targetAge: 65,
        currentAge: 25
      })
      setIsDirty(false)
    }
  }, [scenarioData, isOpen])

  const handleInputChange = (field: string, value: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    setIsDirty(true)
  }

  const handleRiskProfileChange = (field: string, value: number[]) => {
    const newValue = value[0]
    let newFormData = { ...formData, [field]: newValue }
    
    // Auto-adjust other percentages to maintain 100% total
    if (field === 'conservativePercent') {
      const remaining = 100 - newValue
      newFormData.moderatePercent = Math.min(newFormData.moderatePercent, remaining)
      newFormData.aggressivePercent = remaining - newFormData.moderatePercent
    } else if (field === 'moderatePercent') {
      const remaining = 100 - newValue
      newFormData.conservativePercent = Math.min(newFormData.conservativePercent, remaining)
      newFormData.aggressivePercent = remaining - newFormData.conservativePercent
    } else if (field === 'aggressivePercent') {
      const remaining = 100 - newValue
      newFormData.conservativePercent = Math.min(newFormData.conservativePercent, remaining)
      newFormData.moderatePercent = remaining - newFormData.conservativePercent
    }

    setFormData(newFormData)
    setIsDirty(true)
  }

  const handleCancel = () => {
    onOpenChange(false)
    setIsDirty(false)
  }

  const handleUpdate = () => {
    // Here you would typically call an API or update the parent component
    console.log('Updated parameters:', formData)
    setIsDirty(false)
    onOpenChange(false)
  }

  const formatCurrency = (value: number) => {
    if (value >= 1e7) return `NPR ${(value / 1e7).toFixed(1)} Crore`
    if (value >= 1e5) return `NPR ${(value / 1e5).toFixed(1)} Lakh`
    if (value >= 1e3) return `NPR ${(value / 1e3).toFixed(0)}K`
    return `NPR ${Math.round(value).toLocaleString()}`
  }

  const yearsToRetirement = formData.targetAge - formData.currentAge
  const totalInvestment = (formData.currentSavings + (formData.monthlyNewInvestment * 12 * yearsToRetirement))

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-[700px] max-w-[90vw] overflow-y-auto px-2.5">
        <SheetHeader className="space-y-3 pb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                <Calculator className="h-6 w-6 text-white" />
              </div>
              <div>
                <SheetTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  What-If Analysis
                </SheetTitle>
                <SheetDescription className="text-base">
                  Adjust your investment parameters and see how they impact your retirement goals
                </SheetDescription>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </SheetHeader>

        <div className="space-y-6">
          {/* Quick Stats Overview */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <Target className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">Years to Goal</p>
                    <p className="text-2xl font-bold text-blue-900">{yearsToRetirement}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <DollarSign className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-green-800">Total Investment</p>
                    <p className="text-lg font-bold text-green-900">{formatCurrency(totalInvestment)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                  <div>
                    <p className="text-sm font-medium text-purple-800">Annual Increase</p>
                    <p className="text-2xl font-bold text-purple-900">{formData.yearlyIncreaseInInvestment}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Investment Parameters */}
          <Card className="border-0 shadow-lg bg-gradient-to-r from-gray-50 to-gray-100">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-lg">
                <DollarSign className="h-5 w-5 text-gray-600" />
                <span>Investment Parameters</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="currentSavings" className="text-sm font-medium flex items-center space-x-2">
                    <span>Current Savings</span>
                  </Label>
                  <Input
                    id="currentSavings"
                    type="number"
                    value={formData.currentSavings}
                    onChange={(e) => handleInputChange('currentSavings', Number(e.target.value))}
                    className="text-lg font-semibold"
                    placeholder="Enter current savings"
                  />
                  <p className="text-xs text-gray-500">{formatCurrency(formData.currentSavings)}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="monthlyInvestment" className="text-sm font-medium">
                    Monthly New Investment
                  </Label>
                  <Input
                    id="monthlyInvestment"
                    type="number"
                    value={formData.monthlyNewInvestment}
                    onChange={(e) => handleInputChange('monthlyNewInvestment', Number(e.target.value))}
                    className="text-lg font-semibold"
                    placeholder="Enter monthly amount"
                  />
                  <p className="text-xs text-gray-500">{formatCurrency(formData.monthlyNewInvestment)} per month</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="yearlyIncrease" className="text-sm font-medium flex items-center space-x-2">
                    <Percent className="h-4 w-4" />
                    <span>Yearly Increase in Investment</span>
                  </Label>
                  <Input
                    id="yearlyIncrease"
                    type="number"
                    value={formData.yearlyIncreaseInInvestment}
                    onChange={(e) => handleInputChange('yearlyIncreaseInInvestment', Number(e.target.value))}
                    className="text-lg font-semibold"
                    placeholder="Enter percentage"
                    min="0"
                    max="50"
                  />
                  <p className="text-xs text-gray-500">Annual increase percentage</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="targetAge" className="text-sm font-medium flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>Target Retirement Age</span>
                  </Label>
                  <Input
                    id="targetAge"
                    type="number"
                    value={formData.targetAge}
                    onChange={(e) => handleInputChange('targetAge', Number(e.target.value))}
                    className="text-lg font-semibold"
                    placeholder="Enter target age"
                    min="30"
                    max="80"
                  />
                  <p className="text-xs text-gray-500">Retirement target age</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Profile */}
          <Card className="border-0 shadow-lg bg-gradient-to-r from-indigo-50 to-blue-50">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-lg">
                <TrendingUp className="h-5 w-5 text-indigo-600" />
                <span>Risk Profile Allocation</span>
              </CardTitle>
              <p className="text-sm text-gray-600">Adjust your investment allocation across risk levels</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Badge variant="secondary" className="bg-green-100 text-green-700 px-3 py-1">
                        Conservative
                      </Badge>
                      <span className="text-sm text-gray-600">Low risk, stable returns</span>
                    </div>
                    <span className="text-lg font-bold text-green-700">{formData.conservativePercent}%</span>
                  </div>
                  <Slider
                    value={[formData.conservativePercent]}
                    onValueChange={(value) => handleRiskProfileChange('conservativePercent', value)}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Badge variant="secondary" className="bg-blue-100 text-blue-700 px-3 py-1">
                        Moderate
                      </Badge>
                      <span className="text-sm text-gray-600">Balanced risk and return</span>
                    </div>
                    <span className="text-lg font-bold text-blue-700">{formData.moderatePercent}%</span>
                  </div>
                  <Slider
                    value={[formData.moderatePercent]}
                    onValueChange={(value) => handleRiskProfileChange('moderatePercent', value)}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Badge variant="secondary" className="bg-red-100 text-red-700 px-3 py-1">
                        Aggressive
                      </Badge>
                      <span className="text-sm text-gray-600">High risk, high potential returns</span>
                    </div>
                    <span className="text-lg font-bold text-red-700">{formData.aggressivePercent}%</span>
                  </div>
                  <Slider
                    value={[formData.aggressivePercent]}
                    onValueChange={(value) => handleRiskProfileChange('aggressivePercent', value)}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Risk Profile Visualization */}
              <div className="bg-white p-4 rounded-lg border">
                <div className="flex h-6 rounded-full overflow-hidden">
                  <div 
                    className="bg-green-400 transition-all duration-300"
                    style={{ width: `${formData.conservativePercent}%` }}
                  />
                  <div 
                    className="bg-blue-400 transition-all duration-300"
                    style={{ width: `${formData.moderatePercent}%` }}
                  />
                  <div 
                    className="bg-red-400 transition-all duration-300"
                    style={{ width: `${formData.aggressivePercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>Conservative ({formData.conservativePercent}%)</span>
                  <span>Moderate ({formData.moderatePercent}%)</span>
                  <span>Aggressive ({formData.aggressivePercent}%)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-4 mb-8">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="px-8 py-2 border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={!isDirty}
              className="px-8 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Update Analysis
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
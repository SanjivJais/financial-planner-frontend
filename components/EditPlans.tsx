"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Target,
  Calendar,
  DollarSign,
  Wallet,
  TrendingUp,
  Plus,
  Trash2,
  BarChart3,
  Shield,
  Zap,
  Save,
} from "lucide-react"
import { toast } from "react-toastify"
import api from "@/lib/axios"

interface Goal {
  name: string
  targetAmount: string
  targetYear: string
}

interface FinancialData {
  currentSavings: string
  monthlyInvestment: string
  expectedAnnualIncrease: string
}

interface RiskProfile {
  conservative: number
  moderate: number
  aggressive: number
}

interface EditPlanSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData: any
  refreshPlans: () => void
}

const EditPlanSheet = ({
  open,
  onOpenChange,
  initialData,
  refreshPlans,
}: EditPlanSheetProps) => {
  const [isLoading, setIsLoading] = useState(false)
  const [planTitle, setPlanTitle] = useState("")
  const [planDescription, setPlanDescription] = useState("")
  const [goals, setGoals] = useState<Goal[]>([
    { name: "", targetAmount: "", targetYear: "" },
  ])
  const [financialData, setFinancialData] = useState<FinancialData>({
    currentSavings: "",
    monthlyInvestment: "",
    expectedAnnualIncrease: "",
  })
  const [riskProfile, setRiskProfile] = useState<RiskProfile>({
    conservative: 30,
    moderate: 50,
    aggressive: 20,
  })

  // Pre-populate form when initialData changes
  useEffect(() => {
    if (initialData && open) {
      setPlanTitle(initialData.planTitle || "")
      setPlanDescription(initialData.planDescription || "")

      // Pre-populate goals
      if (initialData.goals && initialData.goals.length > 0) {
        const formattedGoals = initialData.goals.map((goal: any) => ({
          name: goal.goalName || "",
          targetAmount: goal.targetAmountCurrentValue?.toLocaleString() || "",
          targetYear: goal.targetYear?.toString() || "",
        }))
        setGoals(formattedGoals)
      } else {
        setGoals([{ name: "", targetAmount: "", targetYear: "" }])
      }

      // Pre-populate financial data from activeScenario or first scenario
      const scenario = initialData.activeScenario || initialData.scenarios?.[0]
      if (scenario?.scenarioParameters) {
        const params = scenario.scenarioParameters
        setFinancialData({
          currentSavings: params.currentSavings?.toLocaleString() || "",
          monthlyInvestment: params.monthlyNewInvestment?.toLocaleString() || "",
          expectedAnnualIncrease: params.yearlyIncreaseInInvestment?.toString() || "",
        })

        // Pre-populate risk profile with proper number conversion
        if (params.riskProfile) {
          setRiskProfile({
            conservative: Number(params.riskProfile.conservativePercent) || 0,
            moderate: Number(params.riskProfile.moderatePercent) || 0,
            aggressive: Number(params.riskProfile.aggressivePercent) || 0,
          })
        }
      }
    }
  }, [initialData, open])

  // Add this useEffect after your existing useEffect
  useEffect(() => {
    // Reset form when sheet closes
    if (!open) {
      setPlanTitle("")
      setPlanDescription("")
      setGoals([{ name: "", targetAmount: "", targetYear: "" }])
      setFinancialData({
        currentSavings: "",
        monthlyInvestment: "",
        expectedAnnualIncrease: "",
      })
      setRiskProfile({
        conservative: 30,
        moderate: 50,
        aggressive: 20,
      })
    }
  }, [open])

  // Add this useEffect to debug
  useEffect(() => {
    console.log("Risk Profile State:", riskProfile)
    console.log("Total Percentage:", getTotalPercentage())
    console.log("Is Valid:", isValidRiskProfile())
  }, [riskProfile])

  const addGoal = () => {
    setGoals([...goals, { name: "", targetAmount: "", targetYear: "" }])
  }

  const removeGoal = (index: number) => {
    if (goals.length > 1) {
      setGoals(goals.filter((_, i) => i !== index))
    }
  }

  const updateGoal = (index: number, field: keyof Goal, value: string) => {
    const updatedGoals = goals.map((goal, i) =>
      i === index ? { ...goal, [field]: value } : goal
    )
    setGoals(updatedGoals)
  }

  const updateFinancialData = (field: keyof FinancialData, value: string) => {
    setFinancialData({ ...financialData, [field]: value })
  }

  const updateRiskProfile = (field: keyof RiskProfile, value: number) => {
    setRiskProfile({ ...riskProfile, [field]: value })
  }

  const getTotalPercentage = () => {
    const conservative = Number(riskProfile.conservative) || 0
    const moderate = Number(riskProfile.moderate) || 0
    const aggressive = Number(riskProfile.aggressive) || 0
    return conservative + moderate + aggressive
  }

  const isValidRiskProfile = () => {
    const total = getTotalPercentage()
    // Add a check to ensure values are numbers
    if (isNaN(total)) {
      return false
    }
    return total <= 100
  }


  const formatDataForAPI = () => {
    const userId = localStorage.getItem("userId") || ""
    const birthYear = parseInt(localStorage.getItem("birthYear") || "0")

    // Transform goals data
    const transformedGoals = goals
      .filter((goal) => goal.name && goal.targetAmount && goal.targetYear)
      .map((goal) => ({
        goalName: goal.name,
        targetAmountCurrentValue:
          parseInt(goal.targetAmount.replace(/,/g, "")) || 0,
        targetYear: parseInt(goal.targetYear) || 0,
      }))

    const formattedData = {
      userId: userId,
      planId: initialData.id,
      planTitle: planTitle || "Untitled plan",
      planDescription: planDescription,
      birthYear: birthYear,
      goals: transformedGoals,
      scenarioParameters: {
        currentSavings:
          parseInt(financialData.currentSavings.replace(/,/g, "")) || 0,
        monthlyNewInvestment:
          parseInt(financialData.monthlyInvestment.replace(/,/g, "")) || 0,
        yearlyIncreaseInInvestment:
          parseInt(financialData.expectedAnnualIncrease) || 0,
        riskProfile: {
          conservativePercent: riskProfile.conservative,
          moderatePercent: riskProfile.moderate,
          aggressivePercent: riskProfile.aggressive,
        },
      },
    }

    return formattedData
  }

  const handleSave = async () => {
    if (!initialData?.id) {
      toast.error("Plan ID not found")
      return
    }

    if (!isValidRiskProfile()) {
      toast.error("Please ensure the risk profile percentages is less than or equal to 100%")
      return
    }

    setIsLoading(true)

    try {
      const formattedData = formatDataForAPI()
      const response = await api.put(`/api/Plans/updatePlan/${initialData.id}`, formattedData)
      
      if (response.status === 200) {
        toast.success("Plan updated successfully!")
        refreshPlans()
        onOpenChange(false)
      }
    } catch (error) {
      console.error("Error updating plan:", error)
      toast.error("Failed to update plan. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[600px] overflow-y-auto bg-white px-10">
        <SheetHeader>
          <SheetTitle className="text-xl font-semibold">
            Edit Plan
            <div className="border mt-2"></div>
          </SheetTitle>
        </SheetHeader>

        <div className="py-6 space-y-6">
          {/* Plan Title and Description */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="plan-title">Plan Title</Label>
                <Input
                  id="plan-title"
                  placeholder="Enter plan title"
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  className="bg-white"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="plan-description">Plan Description</Label>
                <Textarea
                  id="plan-description"
                  placeholder="Enter plan description (optional)"
                  value={planDescription}
                  onChange={(e:any) => setPlanDescription(e.target.value)}
                  className="bg-white min-h-[80px]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Goals Section */}
          <div className="hidden">
            <h3 className="text-lg font-semibold mb-4">Financial Goals</h3>
            <Card>
              <CardContent className="p-6 space-y-4">
                {goals.map((goal, index) => (
                  <div
                    key={index}
                    className="space-y-4 p-4 border bg-[#F6F6F6] rounded-lg relative"
                  >
                    {goals.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => removeGoal(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}

                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor={`goal-name-${index}`}
                          className="flex items-center gap-2"
                        >
                          <Target className="h-4 w-4 text-blue-500" />
                          Goal Name
                        </Label>
                        <Input
                          id={`goal-name-${index}`}
                          placeholder="e.g., House Purchase"
                          value={goal.name}
                          className="bg-white"
                          onChange={(e) => updateGoal(index, "name", e.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label
                            htmlFor={`target-amount-${index}`}
                            className="flex items-center gap-2"
                          >
                            <DollarSign className="h-4 w-4 text-green-500" />
                            Target Amount (NPR)
                          </Label>
                          <Input
                            id={`target-amount-${index}`}
                            placeholder="e.g., 5,00,000"
                            value={goal.targetAmount}
                            className="bg-white"
                            onChange={(e) =>
                              updateGoal(index, "targetAmount", e.target.value)
                            }
                          />
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor={`target-year-${index}`}
                            className="flex items-center gap-2"
                          >
                            <Calendar className="h-4 w-4 text-purple-500" />
                            Target Year
                          </Label>
                          <Input
                            id={`target-year-${index}`}
                            placeholder="e.g., 2030"
                            value={goal.targetYear}
                            className="bg-white"
                            onChange={(e) =>
                              updateGoal(index, "targetYear", e.target.value)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <Button
                  variant="outline"
                  onClick={addGoal}
                  className="w-full bg-[#FAFAFA] border-dashed"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Another Goal
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Financial Data Section */}
          <div className="hidden">
            <h3 className="text-lg font-semibold mb-4">Financial Status</h3>
            <Card className="bg-[#F6F6F6]">
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label
                    htmlFor="current-savings"
                    className="flex items-center gap-2"
                  >
                    <Wallet className="h-4 w-4 text-blue-600" />
                    Total Current Savings & Investments (NPR)
                  </Label>
                  <Input
                    id="current-savings"
                    placeholder="e.g., 2,00,000"
                    value={financialData.currentSavings}
                    className="bg-white"
                    onChange={(e) =>
                      updateFinancialData("currentSavings", e.target.value)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="monthly-investment"
                    className="flex items-center gap-2"
                  >
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    Monthly amount for New Investment (NPR)
                  </Label>
                  <Input
                    id="monthly-investment"
                    placeholder="e.g., 15,000"
                    value={financialData.monthlyInvestment}
                    className="bg-white"
                    onChange={(e) =>
                      updateFinancialData("monthlyInvestment", e.target.value)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="annual-increase"
                    className="flex items-center gap-2"
                  >
                    <BarChart3 className="h-4 w-4 text-orange-500" />
                    Expected Annual Increase in Savings (%)
                  </Label>
                  <Input
                    id="annual-increase"
                    placeholder="e.g., 10"
                    value={financialData.expectedAnnualIncrease}
                    className="bg-white"
                    onChange={(e) =>
                      updateFinancialData("expectedAnnualIncrease", e.target.value)
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Risk Profile Section */}
          <div className="hidden">
            <h3 className="text-lg font-semibold mb-4">Investment Style</h3>
            <div className="space-y-4">
              {/* Conservative Card */}
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-blue-500" />
                          Conservative
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Prioritize safety of capital, accepting lower potential returns for lower risk.
                        </p>
                      </div>
                      <span className="text-sm font-medium">
                        {riskProfile.conservative}%
                      </span>
                    </div>
                    <div className="px-2">
                      <Slider
                        value={[riskProfile.conservative]}
                        onValueChange={(value) =>
                          updateRiskProfile("conservative", value[0])
                        }
                        max={100}
                        min={0}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Moderate Card */}
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-yellow-500" />
                          Moderate
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Seek a balance of safety and growth, comfortable with medium risk and returns.
                        </p>
                      </div>
                      <span className="text-sm font-medium">
                        {riskProfile.moderate}%
                      </span>
                    </div>
                    <div className="px-2">
                      <Slider
                        value={[riskProfile.moderate]}
                        onValueChange={(value) =>
                          updateRiskProfile("moderate", value[0])
                        }
                        max={100}
                        min={0}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Aggressive Card */}
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="flex items-center gap-2">
                          <Zap className="h-4 w-4 text-red-500" />
                          Aggressive
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Aim for higher long-term growth, accepting significant market fluctuations.
                        </p>
                      </div>
                      <span className="text-sm font-medium">
                        {riskProfile.aggressive}%
                      </span>
                    </div>
                    <div className="px-2">
                      <Slider
                        value={[riskProfile.aggressive]}
                        onValueChange={(value) =>
                          updateRiskProfile("aggressive", value[0])
                        }
                        max={100}
                        min={0}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Total Percentage */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total:</span>
                <span
                  className={`text-sm font-bold ${
                    isValidRiskProfile() ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {getTotalPercentage()}%
                </span>
              </div>
              {!isValidRiskProfile() && (
                <p className="text-xs text-red-600 mt-1">
                  Total must be less than or equal to 100% to save changes
                </p>
              )}
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-4">
            <Button
              onClick={handleSave}
              disabled={isLoading || !isValidRiskProfile()}
              className="px-8 bg-yellow-600 text-black hover:bg-yellow-700"
            >
              <Save className="h-4 w-4 mr-2" />
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default EditPlanSheet
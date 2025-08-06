"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Target,
  Calendar,
  DollarSign,
  Wallet,
  TrendingUp,
  Plus,
  Trash2,
  ArrowLeft,
  BarChart3,
  Shield,
  Zap,
} from "lucide-react"
import { toast } from "react-toastify"
import api from "@/lib/axios"
import { financialPlanSchema } from "@/lib/validations/financialPlan"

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

interface CreatePlanDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const CreatePlanDialog = ({ open, onOpenChange }: CreatePlanDialogProps) => {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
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
    return (
      riskProfile.conservative + riskProfile.moderate + riskProfile.aggressive
    )
  }

  const isValidRiskProfile = () => {
    return getTotalPercentage() <= 100
  }

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const formatDataForAPI = () => {
    // Get data from localStorage
    const userId = localStorage.getItem("userId") || ""
    const birthYear = parseInt(localStorage.getItem("birthYear") || "0")

    // Transform goals data
    const transformedGoals = goals
      .filter((goal) => goal.name && goal.targetAmount && goal.targetYear) // Only include complete goals
      .map((goal) => ({
        goalName: goal.name,
        targetAmountCurrentValue:
          parseInt(goal.targetAmount.replace(/,/g, "")) || 0,
        targetYear: parseInt(goal.targetYear) || 0,
      }))

    // Format the data according to your specification
    const formattedData = {
      userId: userId,
      planTitle: "Untitled plan",
      planDescription: "",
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

  const handleForecast = async () => {
    if (!isValidRiskProfile()) {
      alert("Please ensure the risk profile percentages is less than 100%")
      return
    }
    setIsLoading(true)

    // Check if userId and birthYear exist in localStorage
    const userId = localStorage.getItem("userId")
    const birthYear = localStorage.getItem("birthYear")

    if (!userId) {
      alert("User ID not found. Please log in again.")
      return
    }

    if (!birthYear) {
      alert("Birth year not found. Please update your profile.")
      return
    }

    const formattedData = formatDataForAPI()

    // Validate the formatted data using Zod schema
    try {
      financialPlanSchema.parse(formattedData)
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "errors" in error &&
        Array.isArray((error as any).errors)
      ) {
        // Show the first validation error
        const firstError = (error as any).errors[0]
        toast.error(firstError.message || "Validation failed")
      } else {
        toast.error("Please check your input data and try again.")
      }
      return
    }

    try {
      const response = await api.post("api/Plans/create", formattedData)
      console.log(response)
      if (response.status === 200) {
        toast.success(
          response.data.message || "Succcessfully created the plan!"
        )
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(
          error.message || "Failed to create the plan. Please try again."
        )
      }
    } finally {
      onOpenChange(false)
      // Reset form
      setCurrentStep(1)
      setGoals([{ name: "", targetAmount: "", targetYear: "" }])
      setFinancialData({
        currentSavings: "",
        monthlyInvestment: "",
        expectedAnnualIncrease: "",
      })
      setRiskProfile({ conservative: 30, moderate: 50, aggressive: 20 })
      setIsLoading(false)
    }
  }

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="text-sm font-medium text-muted-foreground">
          Step 1/3
        </div>
        <h3 className="text-xl font-semibold">
          What are your financial dreams?
        </h3>
        <p className="text-sm text-muted-foreground">
          Define your goals with target amounts and timelines for better
          planning.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          {goals.map((goal, index) => (
            <div
              key={index}
              className="space-y-4 p-4 border rounded-lg relative"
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
            className="w-full border-dashed"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Another Goal
          </Button>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleNext} className="px-8">
          Next Step
        </Button>
      </div>
    </div>
  )

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="text-sm font-medium text-muted-foreground">
          Step 2/3
        </div>
        <h3 className="text-xl font-semibold">Financial Information</h3>
        <p className="text-sm text-muted-foreground">
          Tell us about your current savings and investment capacity.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-2">
            <Label
              htmlFor="current-savings"
              className="flex items-center gap-2"
            >
              <Wallet className="h-4 w-4 text-blue-600" />
              Total Current Savings (NPR)
            </Label>
            <Input
              id="current-savings"
              placeholder="e.g., 2,00,000"
              value={financialData.currentSavings}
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
              Monthly Investment (NPR)
            </Label>
            <Input
              id="monthly-investment"
              placeholder="e.g., 15,000"
              value={financialData.monthlyInvestment}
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
              Expected Annual Increase (%)
            </Label>
            <Input
              id="annual-increase"
              placeholder="e.g., 10"
              value={financialData.expectedAnnualIncrease}
              onChange={(e) =>
                updateFinancialData("expectedAnnualIncrease", e.target.value)
              }
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button onClick={handleNext} className="px-8">
          Next Step
        </Button>
      </div>
    </div>
  )

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="text-sm font-medium text-muted-foreground">
          Step 3/3
        </div>
        <h3 className="text-xl font-semibold">Risk Profile</h3>
        <p className="text-sm text-muted-foreground">
          Choose your investment strategy based on your risk tolerance.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-500" />
                  Conservative
                </Label>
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
                  style={
                    {
                      "--slider-thumb-color": "#C49D28",
                      "--slider-track-color": "#C49D28",
                    } as React.CSSProperties
                  }
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Low risk, steady returns with capital preservation focus.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <TrendingUp
                    className="h-4 w-4"
                    style={{ color: "#C49D28" }}
                  />
                  Moderate
                </Label>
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
                  style={
                    {
                      "--slider-thumb-color": "#C49D28",
                      "--slider-track-color": "#C49D28",
                    } as React.CSSProperties
                  }
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Balanced approach with moderate risk for better growth
                potential.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-red-500" />
                  Aggressive
                </Label>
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
                  style={
                    {
                      "--slider-thumb-color": "#C49D28",
                      "--slider-track-color": "#C49D28",
                    } as React.CSSProperties
                  }
                />
              </div>
              <p className="text-xs text-muted-foreground">
                High risk, high reward with maximum growth potential.
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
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
                Total must less or equal 100% to create forecast
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleForecast}
          disabled={isLoading || !isValidRiskProfile()}
          className="px-8 bg-primary hover:bg-primary/90"
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          {isLoading ? "Creating Plan..." : "Create Forecast"}
        </Button>
      </div>
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-semibold">
            Create a Plan
          </DialogTitle>
        </DialogHeader>

        <div className="py-6">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default CreatePlanDialog

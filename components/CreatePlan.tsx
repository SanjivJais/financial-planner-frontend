"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Target,
  Calendar,
  IndianRupee as DollarSign,
  Wallet,
  TrendingUp,
  Plus,
  Trash2,
  ArrowLeft,
  BarChart3,
  Shield,
  Zap,
  ArrowRight,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "@/lib/axios";
import { financialPlanSchema } from "@/lib/validations/financialPlan";

interface Goal {
  name: string;
  targetAmount: string;
  targetYear: string;
}

interface FinancialData {
  currentSavings: string;
  monthlyInvestment: string;
  expectedAnnualIncrease: string;
}

interface RiskProfile {
  conservative: number;
  moderate: number;
  aggressive: number;
}

interface CreatePlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEdit?: boolean;
  getPlans?: (() => void | Promise<void> | undefined) | undefined;
}

const CreatePlanDialog = ({
  open,
  onOpenChange,
  isEdit,
  getPlans,
}: CreatePlanDialogProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [goals, setGoals] = useState<Goal[]>([
    { name: "", targetAmount: "", targetYear: "" },
  ]);
  const [financialData, setFinancialData] = useState<FinancialData>({
    currentSavings: "",
    monthlyInvestment: "",
    expectedAnnualIncrease: "",
  });
  const [riskProfile, setRiskProfile] = useState<RiskProfile>({
    conservative: 30,
    moderate: 50,
    aggressive: 20,
  });

  const addGoal = () => {
    setGoals([...goals, { name: "", targetAmount: "", targetYear: "" }]);
  };

  const removeGoal = (index: number) => {
    if (goals.length > 1) {
      setGoals(goals.filter((_, i) => i !== index));
    }
  };

  const updateGoal = (index: number, field: keyof Goal, value: string) => {
    const updatedGoals = goals.map((goal, i) =>
      i === index ? { ...goal, [field]: value } : goal
    );
    setGoals(updatedGoals);
  };

  const updateFinancialData = (field: keyof FinancialData, value: string) => {
    setFinancialData({ ...financialData, [field]: value });
  };

const updateRiskProfile = (field: keyof RiskProfile, value: number) => {
  let newRiskProfile = { ...riskProfile, [field]: value };

  // Auto-adjust other percentages to maintain 100% total
  if (field === "conservative") {
    const remaining = 100 - value;
    newRiskProfile.moderate = Math.min(newRiskProfile.moderate, remaining);
    newRiskProfile.aggressive = remaining - newRiskProfile.moderate;
  } else if (field === "moderate") {
    const remaining = 100 - value;
    newRiskProfile.conservative = Math.min(
      newRiskProfile.conservative,
      remaining
    );
    newRiskProfile.aggressive = remaining - newRiskProfile.conservative;
  } else if (field === "aggressive") {
    const remaining = 100 - value;
    newRiskProfile.conservative = Math.min(
      newRiskProfile.conservative,
      remaining
    );
    newRiskProfile.moderate = remaining - newRiskProfile.conservative;
  }

  setRiskProfile(newRiskProfile);
};

  const getTotalPercentage = () => {
    return (
      riskProfile.conservative + riskProfile.moderate + riskProfile.aggressive
    );
  };

  const isValidRiskProfile = () => {
    return getTotalPercentage() <= 100;
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const formatDataForAPI = () => {
    // Get data from localStorage
    const userId = localStorage.getItem("userId") || "";
    const birthYear = parseInt(localStorage.getItem("birthYear") || "0");

    // Transform goals data
    const transformedGoals = goals
      .filter((goal) => goal.name && goal.targetAmount && goal.targetYear) // Only include complete goals
      .map((goal) => ({
        goalName: goal.name,
        targetAmountCurrentValue:
          parseInt(goal.targetAmount.replace(/,/g, "")) || 0,
        targetYear: parseInt(goal.targetYear) || 0,
      }));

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
    };

    return formattedData;
  };

  const handleForecast = async () => {
    if (!isValidRiskProfile()) {
      alert("Please ensure the risk profile percentages is less than 100%");
      return;
    }
    setIsLoading(true);

    // Check if userId and birthYear exist in localStorage
    const userId = localStorage.getItem("userId");
    const birthYear = localStorage.getItem("birthYear");

    if (!userId) {
      alert("User ID not found. Please log in again.");
      return;
    }

    if (!birthYear) {
      alert("Birth year not found. Please update your profile.");
      return;
    }

    const formattedData = formatDataForAPI();

    // Validate the formatted data using Zod schema
    const validationResult = financialPlanSchema.safeParse(formattedData);

    if (!validationResult.success) {
      // Get the first error from Zod validation
      const firstError = validationResult.error.issues[0];
      const errorMessage = firstError.message;
      toast.error(errorMessage);
      setIsLoading(false);
      return;
    }
    try {
      const response = await api.post("api/Plans/create", formattedData);
      console.log(response);
      if (response.status === 200) {
        toast.success(
          response.data.message || "Succcessfully created the plan!"
        );
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(
          error.message || "Failed to create the plan. Please try again."
        );
      }
    } finally {
      onOpenChange(false);
      // Reset form
      setCurrentStep(1);
      setGoals([{ name: "", targetAmount: "", targetYear: "" }]);
      setFinancialData({
        currentSavings: "",
        monthlyInvestment: "",
        expectedAnnualIncrease: "",
      });
      setRiskProfile({ conservative: 30, moderate: 50, aggressive: 20 });
      setIsLoading(false);
      if (isEdit && typeof getPlans === "function") {
        getPlans();
      }
    }
  };

  const renderStep1 = () => (
    <div className="flex flex-col h-full">
      <div className="flex flex-col gap-3 items-center pb-6">
        <div className="text-center space-y-2">
          <div className="text-sm font-medium text-muted-foreground">
            Step 1/3
          </div>
          <h3 className="text-2xl font-semibold">
            What are your financial dreams?
          </h3>
          <p className="text-sm text-muted-foreground mb-3">
            Add your most important long-term goals such as Retirement and House Purchase.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:w-[90%]">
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
                      Target Amount (Current Value)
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
        </div>
      </div>

      <Button
        onClick={handleNext}
        className="flex items-center hover:bg-accent-dark px-8 bg-accent-light text-black w-fit self-center"
      >
        Next Step
        <ArrowRight className="h-4 w-2 mr-2" />
      </Button>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6 flex flex-col">
      <div className="text-center space-y-2">
        <div className="text-sm font-medium text-muted-foreground">
          Step 2/3
        </div>
        <h3 className="text-2xl font-semibold">
          What's your current financial status?
        </h3>
        <p className="text-sm text-muted-foreground">
          Your current financial status and investment plan helps us create <br /> personalized
          projections.
        </p>
      </div>

      <Card className="bg-[#F6F6F6] shadow-none lg:w-[90%] self-center">
        <CardContent className="px-4 space-y-6">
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
              Expected Annual Increase in Investment Amount (%)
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

      <div className="flex justify-center gap-6">
        <Button
          variant="secondary"
          className="bg-[#F6F6F6] border"
          onClick={handleBack}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleNext}
          className="px-8 bg-accent-light hover:bg-accent-dark text-black"
        >
          Next Step
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="text-sm font-medium text-muted-foreground">
          Step 3/3
        </div>
        <h3 className="text-2xl font-semibold">
          What's your investment style?
        </h3>
        <p className="text-sm text-muted-foreground">
          Distribute portions of your total investment into specific risk
          profiles.
        </p>
      </div>

      <Card className="bg-[#F6F6F6] shadow-none">
        <CardContent className="space-y-6 pt-6">
          <div className="space-y-6">
            {/* Conservative */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                    Conservative
                  </div>
                  <span className="text-sm text-gray-600">
                    Low risk, stable returns
                  </span>
                </div>
                <span className="text-lg font-bold text-green-700">
                  {riskProfile.conservative}%
                </span>
              </div>
              <Slider
                value={[riskProfile.conservative]}
                onValueChange={(value) =>
                  updateRiskProfile("conservative", value[0])
                }
                max={100}
                step={5}
                className="w-full"
              />
            </div>

            {/* Moderate */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                    Moderate
                  </div>
                  <span className="text-sm text-gray-600">
                    Balanced risk and return
                  </span>
                </div>
                <span className="text-lg font-bold text-blue-700">
                  {riskProfile.moderate}%
                </span>
              </div>
              <Slider
                value={[riskProfile.moderate]}
                onValueChange={(value) =>
                  updateRiskProfile("moderate", value[0])
                }
                max={100}
                step={5}
                className="w-full"
              />
            </div>

            {/* Aggressive */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                    Aggressive
                  </div>
                  <span className="text-sm text-gray-600">
                    High risk, high potential returns
                  </span>
                </div>
                <span className="text-lg font-bold text-red-700">
                  {riskProfile.aggressive}%
                </span>
              </div>
              <Slider
                value={[riskProfile.aggressive]}
                onValueChange={(value) =>
                  updateRiskProfile("aggressive", value[0])
                }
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
                style={{ width: `${riskProfile.conservative}%` }}
              />
              <div
                className="bg-blue-400 transition-all duration-300"
                style={{ width: `${riskProfile.moderate}%` }}
              />
              <div
                className="bg-red-400 transition-all duration-300"
                style={{ width: `${riskProfile.aggressive}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>Conservative ({riskProfile.conservative}%)</span>
              <span>Moderate ({riskProfile.moderate}%)</span>
              <span>Aggressive ({riskProfile.aggressive}%)</span>
            </div>
          </div>

          {/* Total validation */}
          {!isValidRiskProfile() && (
            <p className="text-sm text-red-600 text-center">
              Total must be less than or equal to 100% to create forecast
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-center gap-6">
        <Button variant="outline" className="bg-[#F6F6F6]" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleForecast}
          disabled={isLoading || !isValidRiskProfile()}
          className="px-8 bg-accent-light text-black hover:bg-accent-dark"
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          {isLoading ? "Creating Plan..." : "Forecast My Financial Future"}
        </Button>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="lg:max-w-3xl max-w-2xl w-[40vw] max-h-[90vh] overflow-y-auto bg-white p-0">
        <DialogHeader className="border-b border-gray-300 px-4 py-3">
          <DialogTitle className="text-xl font-semibold">
            Create a Plan
          </DialogTitle>
        </DialogHeader>

        <div className="p-4 min-h-[70vh]">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePlanDialog;

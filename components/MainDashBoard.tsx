"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog"
import { Plus } from "lucide-react";
import RightPanel from "./RightPanel";
import { useState, useEffect } from "react";
import CreatePlanDialog from "./CreatePlan";
import { format } from "date-fns-tz";
import api from "@/lib/axios";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "react-toastify";

const getStatusStyle = (status: string) => {
  switch (status) {
    case "On Track":
      return "bg-[#8541D8] text-white";
    case "Excellent":
      return "bg-green-500 text-white";
    case "Slightly Achievable":
      return "bg-yellow-500 text-white";
    default:
      return "bg-gray-500 text-white";
  }
};

function MainDashBoard() {
  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [scenarioTitle, setScenarioTitle] = useState("Default Title");
  const [scenarioDescription, setScenarioDescription] = useState("");
  type Scenario = {
    scenarioTitle?: string;
    scenarioParameters?: {
      currentSavings: number;
      monthlyNewInvestment: number;
      yearlyIncreaseInInvestment: number;
      riskProfile: {
        conservativePercent: number;
        moderatePercent: number;
        aggressivePercent: number;
      };
    };
    scenarioResult?: {
      percentilePath?: {
        fifthPercentile: { year: number; value: number }[];
        median: { year: number; value: number }[];
        ninetyFifthPercentile: { year: number; value: number }[];
      };
      goalsSuccess?: {
        goalName: string;
        targetYear: number;
        inflatedTargetAmount: number;
        probabilityOfSuccess: number;
      }[];
    };
  };

  type PlanData = {
    id?: string;
    planTitle?: string;
    createdAt?: string;
    scenarios?: Scenario[];
    planDescription?: string;
  };

  const [planData, setPlanData] = useState<PlanData | null>(null);
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(0);
  const [chartData, setChartData] = useState([]);
  const [tempAnalysisResult, setTempAnalysisResult] = useState<any>(null);
  const [showSaveButton, setShowSaveButton] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Add loading state
  const [showPlanDescription, isShowPlanDescription] = useState(false);

  useEffect(() => {
    // Get plan ID from localStorage
    const storedPlanData = localStorage.getItem("selectedPlanData");
    if (storedPlanData) {
      const parsedData = JSON.parse(storedPlanData);
      const planId = parsedData.id;

      // Fetch plan data from API
      const fetchPlanData = async () => {
        try {
          setIsLoading(true);
          const response = await api.get(`/api/Plans/getPlan/${planId}`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          });

          setPlanData(response.data);
          // console.log("Fetched plan data:", response.data);

          // Update localStorage with fresh plan data including engineParameters
          try {
            localStorage.setItem("selectedPlanData", JSON.stringify(response.data));
            // Log engineParameters from first scenario for verification
            if (response.data.scenarios && response.data.scenarios.length > 0) {
              const firstScenario = response.data.scenarios[0];
              if (firstScenario.engineParameters) {
                console.log("=== Plan Data Loaded ===");
                console.log("First Scenario Engine Parameters:", JSON.stringify(firstScenario.engineParameters, null, 2));
              }
            }
          } catch (error) {
            console.error("Error updating localStorage:", error);
          }

          // Process chart data for the first scenario by default
          if (response.data.scenarios && response.data.scenarios.length > 0) {
            processChartData(response.data.scenarios[0]);
          }
        } catch (error) {
          console.error("Error fetching plan data:", error);
          // Fallback to localStorage data if API fails
          setPlanData(parsedData);
          if (parsedData.scenarios && parsedData.scenarios.length > 0) {
            processChartData(parsedData.scenarios[0]);
          }
        } finally {
          setIsLoading(false);
          console.log(isLoading);
        }
      };

      fetchPlanData();
    } else {
      setIsLoading(false);
    }
  }, []);

  const processChartData = (scenario: any) => {
    if (!scenario.scenarioResult?.percentilePath) return;

    const { fifthPercentile, median, ninetyFifthPercentile } =
      scenario.scenarioResult.percentilePath;

    // Combine all data points
    const combinedData = fifthPercentile.map((item: any, index: number) => ({
      year: item.year,
      fifthPercentile: item.value,
      median: median[index]?.value || 0,
      ninetyFifthPercentile: ninetyFifthPercentile[index]?.value || 0,
    }));

    setChartData(combinedData);
  };

  const handleScenarioChange = (scenarioIndex: any) => {
    setSelectedScenarioIndex(scenarioIndex);
    if (planData?.scenarios && planData.scenarios[scenarioIndex]) {
      processChartData(planData.scenarios[scenarioIndex]);
    }
  };

  const handleAnalysisComplete = (result: any) => {
    // Store the temporary analysis result
    console.log("result", result);
    console.log("planData", planData);
    setTempAnalysisResult(result);
    setShowSaveButton(true);

    // Update the current scenario with new results
    if (
      planData &&
      planData.scenarios &&
      planData.scenarios[selectedScenarioIndex]
    ) {
      // Clone scenarios array and scenario to ensure new references
      const updatedPlanData = {
        ...planData,
        scenarios: [...planData.scenarios],
      };
      const existingScenario = updatedPlanData.scenarios![
        selectedScenarioIndex
      ] as any;
      const updatedScenario = { ...existingScenario };

      // Update the scenario with new results
      updatedScenario.scenarioResult = {
        percentilePath: result.percentilePath,
        goalsSuccess: result.goalsSuccess,
      };

      // Update the scenario parameters with the new values
      const usedParams = result.scenarioParameters || {};
      updatedScenario.scenarioParameters = {
        ...existingScenario.scenarioParameters,
        currentSavings:
          usedParams.currentSavings ??
          existingScenario.scenarioParameters?.currentSavings ??
          0,
        monthlyNewInvestment:
          usedParams.monthlyNewInvestment ??
          existingScenario.scenarioParameters?.monthlyNewInvestment ??
          0,
        yearlyIncreaseInInvestment:
          usedParams.yearlyIncreaseInInvestment ??
          existingScenario.scenarioParameters?.yearlyIncreaseInInvestment ??
          0,
        riskProfile:
          usedParams.riskProfile ||
          existingScenario.scenarioParameters?.riskProfile,
      };

      // Write back and persist
      updatedPlanData.scenarios![selectedScenarioIndex] = updatedScenario;
      setPlanData(updatedPlanData);
      // try {
      //   localStorage.setItem(
      //     "selectedPlanData",
      //     JSON.stringify(updatedPlanData)
      //   );
      // } catch {}

      // Process the new chart data
      processChartData(updatedScenario);
    }
  };

  const handleSaveScenario = async () => {
    // console.log("Saving scenario with result:", tempAnalysisResult);

    try {
      const body = {
        planId: planData?.id,
        scenarioTitle: scenarioTitle,
        scenarioDescription: scenarioDescription,
        scenarioParameters: tempAnalysisResult.scenarioParameters || {},
        scenarioResult: {
          goalsSuccess: tempAnalysisResult.goalsSuccess || [],
          percentilePath: tempAnalysisResult.percentilePath || {},
        },
      };

      const response = await api.post("/api/Scenario/save", body);
      if (response.status === 200) {
        toast.success(response.data.message || "Saved scenario successfully!");
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(
          error.message || "Failed to save scenario. Please try again."
        );
      }
    }

    setShowSaveButton(false);
    setShowSaveDialog(false);
    setTempAnalysisResult(null);
    setScenarioTitle("Default Title");
    setScenarioDescription("");
  };

  const formatValue = (value: any) => {
    // Handle very large numbers properly
    if (value >= 1e12) return `NPR ${(value / 1e12).toFixed(2)} Trillion`;
    if (value >= 1e9) return `NPR ${(value / 1e9).toFixed(2)} Billion`;
    if (value >= 1e7) return `NPR ${(value / 1e7).toFixed(2)} Crore`;
    if (value >= 1e5) return `NPR ${(value / 1e5).toFixed(2)} Lakh`;
    if (value >= 1e3) return `NPR ${(value / 1e3).toFixed(0)}K`;
    return `NPR ${Math.round(value).toLocaleString()}`;
  };

  const formatValueShort = (value: any) => {
    if (value >= 1e12) return `${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e7) return `${(value / 1e7).toFixed(2)}Cr`;
    if (value >= 1e5) return `${(value / 1e5).toFixed(2)}L`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(0)}K`;
    return Math.round(value).toString();
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border rounded-lg shadow-xl border-gray-200">
          <p className="font-semibold text-gray-800 mb-2">{`Year: ${label}`}</p>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: entry.color }}
                ></div>
                <span
                  className="text-sm font-medium"
                  style={{ color: entry.color }}
                >
                  {entry.name}:
                </span>
                <span className="text-sm font-bold text-gray-700">
                  {formatValue(entry.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  const getGoalStatus = (probability: number) => {
    if (probability >= 90) return "Excellent";
    if (probability >= 70) return "On Track";
    if (probability >= 50) return "Slightly Achievable";
    return "Needs Attention";
  };

  const currentScenario = planData?.scenarios?.[selectedScenarioIndex];

  return (
    <div className="flex flex-col h-full w-full">
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white border-gray-200">
        {/* Dashboard Header */}
        <div className="flex px-6 items-center justify-between h-16">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              className="bg-accent-light text-black hover:bg-accent-dark"
              onClick={() => setIsCreatePlanOpen(true)}
            >
              <Plus className="h-4 w-4" />
              New Plan
            </Button>
          </div>
        </div>
        <div className="border"></div>

        {/* Plan Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-semibold text-foreground">
              {planData?.planTitle || "Untitled Plan"}
            </h2>
            <span className="text-sm mx-2 text-muted-foreground border rounded-full px-2 bg-[#F6F6F6]">
              Created on{" "}
              {planData?.createdAt &&
                format(planData.createdAt, "MMM dd, yyyy")}
            </span>
            <Button
              className="bg-gray-500 hover:bg-gray-700 cursor-pointer"
              onClick={() => {
                isShowPlanDescription(true)
              }}
            >
              Show Plan Description
            </Button>
          </div>
          <AlertDialog
            open={showPlanDescription}
            onOpenChange={isShowPlanDescription}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Plan Description</AlertDialogTitle>
                <AlertDialogDescription>
                  {planData?.planDescription || "No Plan Description yet"}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  onClick={() => isShowPlanDescription(false)}
                  className="bg-green-500 hover:bg-green-600"
                >
                  Done
                </AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <div className="flex items-center gap-3">
            {showSaveButton && (
              <Button
                className="bg-green-600 text-white hover:bg-green-700"
                onClick={() => setShowSaveDialog(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Save Scenario
              </Button>
            )}
            {planData?.scenarios && planData.scenarios.length > 0 && (
              <Select
                defaultValue="0"
                onValueChange={(value) => handleScenarioChange(parseInt(value))}
              >
                <SelectTrigger className="w-full sm:w-48 bg-[#F6F6F6]">
                  <SelectValue placeholder="Select scenario" />
                </SelectTrigger>
                <SelectContent>
                  {planData.scenarios.map((scenario, index) => (
                    <SelectItem key={index} value={index.toString()}>
                      {scenario.scenarioTitle || `Scenario #${index + 1}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </div>

      {/* Save Scenario Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Save Scenario</DialogTitle>
            <DialogDescription>
              Enter the details for your scenario. Click submit when you're
              done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="scenarioTitle">Scenario Title</Label>
              <Input
                id="scenarioTitle"
                value={scenarioTitle}
                onChange={(e) => setScenarioTitle(e.target.value)}
                placeholder="Enter scenario title"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="scenarioDescription">Scenario Description</Label>
              <Textarea
                id="scenarioDescription"
                value={scenarioDescription}
                onChange={(e) => setScenarioDescription(e.target.value)}
                placeholder="Enter scenario description (optional)"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowSaveDialog(false)
                setScenarioTitle("Default Title")
                setScenarioDescription("")
              }}
            >
              Cancel
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={handleSaveScenario}
            >
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Scrollable Content */}
      <div className="grid grid-cols-12 overflow-hidden gap-6 px-6 pt-2 pb-4">
        <div className="flex-1 overflow-y-auto space-y-6 col-span-8">
          {/* Growth Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Projected Wealth Growth Over Time</span>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-gray-600">5th Percentile</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-gray-600">Median</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-gray-600">95th Percentile</span>
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                  >
                    <XAxis
                      dataKey="year"
                      axisLine={true}
                      tickLine={true}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      stroke="#e2e8f0"
                    />
                    <YAxis
                      axisLine={true}
                      tickLine={true}
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      tickFormatter={formatValueShort}
                      stroke="#e2e8f0"
                      width={80}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <defs>
                      <linearGradient
                        id="gradient5th"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#ef4444"
                          stopOpacity={0.1}
                        />
                        <stop
                          offset="95%"
                          stopColor="#ef4444"
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                      <linearGradient
                        id="gradientMedian"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#0ea5e9"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="95%"
                          stopColor="#0ea5e9"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                      <linearGradient
                        id="gradient95th"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#22c55e"
                          stopOpacity={0.1}
                        />
                        <stop
                          offset="95%"
                          stopColor="#22c55e"
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                    </defs>
                    <Line
                      type="monotone"
                      dataKey="fifthPercentile"
                      stroke="#ef4444"
                      strokeWidth={2.5}
                      dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
                      activeDot={{
                        r: 6,
                        stroke: "#ef4444",
                        strokeWidth: 2,
                        fill: "#fff",
                      }}
                      name="5th Percentile"
                      strokeDasharray="5 5"
                    />
                    <Line
                      type="monotone"
                      dataKey="median"
                      stroke="#0ea5e9"
                      strokeWidth={3}
                      dot={{ fill: "#0ea5e9", strokeWidth: 2, r: 5 }}
                      activeDot={{
                        r: 8,
                        stroke: "#0ea5e9",
                        strokeWidth: 3,
                        fill: "#fff",
                      }}
                      name="Median"
                    />
                    <Line
                      type="monotone"
                      dataKey="ninetyFifthPercentile"
                      stroke="#22c55e"
                      strokeWidth={2.5}
                      dot={{ fill: "#22c55e", strokeWidth: 2, r: 4 }}
                      activeDot={{
                        r: 6,
                        stroke: "#22c55e",
                        strokeWidth: 2,
                        fill: "#fff",
                      }}
                      name="95th Percentile"
                      strokeDasharray="5 5"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700">
                  <span className="font-semibold">Interactive Chart:</span>{" "}
                  Hover over data points to see detailed values. The median line
                  shows the most likely scenario, while the 5th and 95th
                  percentiles show the range of possible outcomes.
                </p>
              </div>
            </CardContent>
          </Card>
          {/* Goal Feasibility */}
          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-primary"></div>
                </div>
                Goal Feasibility
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Individual Goal Cards */}
              <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-1">
                {currentScenario?.scenarioResult?.goalsSuccess?.map(
                  (goal, index) => {
                    const status = getGoalStatus(goal.probabilityOfSuccess)
                    return (
                      <Card
                        key={index}
                        className="border-dashed shadow-sm bg-[#F6F6F699]"
                      >
                        <CardContent className="">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-medium text-foreground">
                                  {goal.goalName} (by {goal.targetYear})
                                </h4>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Future Target:{" "}
                                  {formatValue(goal.inflatedTargetAmount)}
                                </p>
                              </div>
                              <span
                                className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusStyle(
                                  status
                                )}`}
                              >
                                {status}
                              </span>
                            </div>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">
                                  Success Probability
                                </span>
                                <span className="font-medium">
                                  {goal.probabilityOfSuccess}%
                                </span>
                              </div>
                              <Progress
                                value={goal.probabilityOfSuccess}
                                className="h-2"
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  }
                )}
              </div>

              {/* Overall Success Rate */}
              {/* {currentScenario?.scenarioResult?.goalsSuccess && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-foreground">
                      Probability of success of all goals:
                    </span>
                    <span className="font-bold text-lg text-primary">
                      {(
                        currentScenario.scenarioResult.goalsSuccess.reduce(
                          (acc, goal) => acc + goal.probabilityOfSuccess,
                          0
                        ) / currentScenario.scenarioResult.goalsSuccess.length
                      ).toFixed(2)}
                      %
                    </span>
                  </div>

                  <div className="border border-dashed"></div>
                </>
              )} */}

              {/* Note */}
              <div className="text-[13px] text-[#382B04] bg-[#B1880B12] border border-[#B1880B] p-3 rounded-lg">
                <span className="font-semibold">Note</span>: For trajectories
                where specific goals are met, it is considered that the
                corresponding amount is withdrawn. Therefore, the above goals
                and their success probabilities are dependent on their
                predecessors.
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="col-span-4 space-y-6">
          <RightPanel
            planData={planData}
            scenarioIndex={selectedScenarioIndex}
            onAnalysisComplete={handleAnalysisComplete}
          />
          
          {/* Financial Instruments Info Card */}
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                Financial Instruments by Risk Category
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Conservative Section */}
              <div className="bg-green-50 border-l-4 border-green-500 rounded-r-lg p-4 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <h4 className="font-semibold text-green-800">Conservative</h4>
                  <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                    Low Risk, Low Return
                  </span>
                </div>
                <ul className="space-y-1.5 text-sm text-green-700">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                    Savings Account
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                    Fixed Deposit (FD)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                    Government Bonds
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                    Citizen Saving Bonds
                  </li>
                </ul>
              </div>

              {/* Moderate Section */}
              <div className="bg-yellow-50 border-l-4 border-yellow-500 rounded-r-lg p-4 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <h4 className="font-semibold text-yellow-800">Moderate</h4>
                  <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-full">
                    Medium Risk, Balanced Return
                  </span>
                </div>
                <ul className="space-y-1.5 text-sm text-yellow-700">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
                    Employees Provident Fund (EPF)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
                    Citizen Investment Trust (CIT)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
                    Mutual Funds
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
                    Gold / Precious Metals
                  </li>
                </ul>
              </div>

              {/* Aggressive Section */}
              <div className="bg-red-50 border-l-4 border-red-500 rounded-r-lg p-4 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <h4 className="font-semibold text-red-800">Aggressive</h4>
                  <span className="text-xs text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                    High Risk, High Return
                  </span>
                </div>
                <ul className="space-y-1.5 text-sm text-red-700">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    NEPSE Stocks
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    Real Estate
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      {/* Create Plan Dialog */}
      <CreatePlanDialog
        open={isCreatePlanOpen}
        onOpenChange={setIsCreatePlanOpen}
      />
    </div>
  )
}

export default MainDashBoard;

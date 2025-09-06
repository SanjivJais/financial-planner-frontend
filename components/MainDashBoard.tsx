"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts"
import { Plus } from "lucide-react"
import RightPanel from "./RightPanel"
import { useState } from "react"
import CreatePlanDialog from "./CreatePlan"

const chartData = [
  { age: 30, amount: 10 },
  { age: 35, amount: 25 },
  { age: 40, amount: 45 },
  { age: 45, amount: 70 },
  { age: 50, amount: 100 },
  { age: 55, amount: 140 },
  { age: 60, amount: 190 },
]

const goals = [
  {
    title: "House purchase (by 2030)",
    target: "NPR 5.3 Lakhs",
    probability: 78,
    status: "Slightly Achievable",
    color: "bg-yellow-500",
  },
  {
    title: "Child Education (by 2043)",
    target: "NPR 20.8 Lakhs",
    probability: 84,
    status: "On Track",
    color: "bg-purple-500",
  },
  {
    title: "Retirement Planning (by 2052)",
    target: "NPR 1.16 Cr",
    probability: 94,
    status: "Excellent",
    color: "bg-green-500",
  },
]

const getStatusStyle = (status: string) => {
  switch (status) {
    case "On Track":
      return "bg-[#8541D8] text-white"
    case "Excellent":
      return "bg-green-500 text-white"
    case "Slightly Achievable":
      return "bg-yellow-500 text-white"
    default:
      return "bg-gray-500 text-white"
  }
}

function MainDashBoard() {
  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false)

  return (
    <div className="flex flex-col h-full">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-white border-gray-200 pb-4 mb-6">
        {/* Dashboard Header */}
        <div className="flex py-2 items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              Dashboard
            </h1>
          </div>
          <Button
            className="bg-yellow-500 text-black hover:bg-yellow-700"
            onClick={() => setIsCreatePlanOpen(true)}
          >
            <Plus className="h-4 w-4" />
            New Plan
          </Button>
        </div>
        <div className="border"></div>

        {/* Plan Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-medium text-foreground">
              Sanjiv&apos;s long term plan
            </h2>
            <span className="text-sm text-muted-foreground border rounded-md px-2 bg-[#F6F6F6]">
              Active Plan
            </span>
            <span className="text-sm mx-2 text-muted-foreground border rounded-md px-2 bg-[#F6F6F6]">
              Created on July 22, 2024
            </span>
          </div>
          <Select defaultValue="scenario1">
            <SelectTrigger className="w-full sm:w-48 bg-[#F6F6F6]">
              <SelectValue placeholder="Select scenario" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="scenario1">Scenario #1</SelectItem>
              <SelectItem value="scenario2">Scenario #2</SelectItem>
              <SelectItem value="scenario3">Scenario #3</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 flex overflow-hidden gap-6">
        <div className="flex-1 overflow-y-auto space-y-6">
          {/* Growth Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Potential Growth Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis
                      dataKey="age"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #e2e8f0",
                        borderRadius: "6px",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#0ea5e9"
                      strokeWidth={2}
                      dot={{ fill: "#0ea5e9", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Goal Feasibility */}
          <Card>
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
                {goals.map((goal, index) => (
                  <Card
                    key={index}
                    className="border-dashed shadow-sm bg-[#F6F6F699]"
                  >
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-foreground">
                              {goal.title}
                            </h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              Future Target: {goal.target}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusStyle(
                              goal.status
                            )}`}
                          >
                            {goal.status}
                          </span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                              Success Probability
                            </span>
                            <span className="font-medium">
                              {goal.probability}%
                            </span>
                          </div>
                          <Progress value={goal.probability} className="h-2" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Overall Success Rate */}

              <div className="flex justify-between items-center">
                <span className="font-medium text-foreground">
                  Probability of success of all goals:
                </span>
                <span className="font-bold text-lg text-primary">61.58%</span>
              </div>

              <div className="border border-dashed"></div>

              {/* Note */}
              <div className="text-xs text-[#382B04] bg-[#B1880B12] border border-[#B1880B] p-3 rounded-lg">
                <span className="font-semibold">Note</span>: For trajectories where specific goals are met, it is
                considered that the corresponding amount is withdrawn.
                Therefore, the above goals and their success probabilities are
                dependent on their predecessors.
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="w-80">
          <RightPanel />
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

export default MainDashBoard

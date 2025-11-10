// lib/validations/financial-plan.ts
import { z } from "zod"

// Preprocessing function to remove commas and convert to number
const preprocessNumber = z.preprocess((val) => {
  if (typeof val === "string") {
    return Number(val.replace(/,/g, ""));
  }
  return val;
}, z.number());

// Goal validation schema
const goalSchema = z.object({
  goalName: z
    .string()
    .trim(),
  targetAmountCurrentValue: z.preprocess((val) => {
    if (typeof val === "string") {
      return Number(val.replace(/,/g, ""));
    }
    return val;
  }, z
    .number()
    .min(1, "Target amount must be greater than 0")
    .max(1000000000, "Target amount is too large")
    .int("Target amount must be a whole number")),
  targetYear: z.preprocess((val) => {
    if (typeof val === "string") {
      return Number(val.replace(/,/g, ""));
    }
    return val;
  }, z
    .number()
    .min(new Date().getFullYear(), "Target year cannot be in the past or negative")
    .max(new Date().getFullYear() + 70, "Target year is too far in the future")
    .int("Target year must be a whole number"))
})

// Risk profile validation schema
const riskProfileSchema = z.object({
  conservativePercent: z
    .number()
    .min(0, "Conservative percentage cannot be negative")
    .max(100, "Conservative percentage cannot exceed 100"),
  moderatePercent: z
    .number()
    .min(0, "Moderate percentage cannot be negative")
    .max(100, "Moderate percentage cannot exceed 100"),
  aggressivePercent: z
    .number()
    .min(0, "Aggressive percentage cannot be negative")
    .max(100, "Aggressive percentage cannot exceed 100")
}).refine((data) => {
  const total = data.conservativePercent + data.moderatePercent + data.aggressivePercent
  return total <= 100
}, {
  message: "Total risk profile percentages must not exceed 100%",
  path: ["riskProfile"]
})

// Scenario parameters validation schema
const scenarioParametersSchema = z.object({
  currentSavings: z.preprocess((val) => {
    if (typeof val === "string") {
      return Number(val.replace(/,/g, ""));
    }
    return val;
  }, z
    .number()
    .min(0, "Current savings cannot be negative")
    .max(1000000000, "Current savings amount is too large")
    .int("Current savings must be a whole number")),
  monthlyNewInvestment: z.preprocess((val) => {
    if (typeof val === "string") {
      return Number(val.replace(/,/g, ""));
    }
    return val;
  }, z
    .number()
    .min(0, "Monthly investment cannot be negative")
    .max(10000000, "Monthly investment amount is too large")
    .int("Monthly investment must be a whole number")),
  yearlyIncreaseInInvestment: z.preprocess((val) => {
    if (typeof val === "string") {
      return Number(val.replace(/,/g, ""));
    }
    return val;
  }, z
    .number()
    .min(0, "Yearly increase cannot be negative")
    .max(100, "Yearly increase cannot exceed 100%")
    .int("Yearly increase must be a whole number")),
  riskProfile: riskProfileSchema
})

// Main financial plan validation schema
export const financialPlanSchema = z.object({
  userId: z
    .string()
    .min(1, "User ID is required")
    .regex(/^[a-fA-F0-9]{24}$/, "Invalid user ID format"),
  planTitle: z
    .string()
    .min(1, "Plan title is required")
    .max(200, "Plan title must be less than 200 characters")
    .trim(),
  planDescription: z
    .string()
    .max(1000, "Plan description must be less than 1000 characters")
    .trim(),
  birthYear: z.preprocess((val) => {
    if (typeof val === "string") {
      return Number(val.replace(/,/g, ""));
    }
    return val;
  }, z
    .number()
    .min(1900, "Birth year is too early")
    .max(new Date().getFullYear() - 18, "Must be at least 18 years old")
    .int("Birth year must be a whole number")),
  goals: z
    .array(goalSchema)
    .min(1, "At least one goal is required")
    .max(10, "Maximum 10 goals allowed"),
  scenarioParameters: scenarioParametersSchema
})

// Form validation schemas (for UI forms before API submission)
export const goalFormSchema = z.object({
  name: z
    .string()
    .min(1, "Goal name is required")
    .max(100, "Goal name must be less than 100 characters")
    .trim(),
  targetAmount: z
    .string()
    .min(1, "Target amount is required")
    .regex(/^\d{1,3}(,\d{3})*$|^\d+$/, "Please enter a valid amount"),
  targetYear: z
    .string()
    .min(1, "Target year is required")
    .regex(/^\d{4}$/, "Please enter a valid 4-digit year")
})

export const financialDataFormSchema = z.object({
  currentSavings: z
    .string()
    .min(1, "Current savings is required")
    .regex(/^\d{1,3}(,\d{3})*$|^\d+$/, "Please enter a valid amount"),
  monthlyInvestment: z
    .string()
    .min(1, "Monthly investment is required")
    .regex(/^\d{1,3}(,\d{3})*$|^\d+$/, "Please enter a valid amount"),
  expectedAnnualIncrease: z
    .string()
    .min(1, "Expected annual increase is required")
    .regex(/^\d{1,2}$/, "Please enter a valid percentage (0-99)")
})

export const riskProfileFormSchema = z.object({
  conservative: z
    .number()
    .min(0, "Conservative percentage cannot be negative")
    .max(100, "Conservative percentage cannot exceed 100"),
  moderate: z
    .number()
    .min(0, "Moderate percentage cannot be negative")
    .max(100, "Moderate percentage cannot exceed 100"),
  aggressive: z
    .number()
    .min(0, "Aggressive percentage cannot be negative")
    .max(100, "Aggressive percentage cannot exceed 100")
}).refine((data) => {
  const total = data.conservative + data.moderate + data.aggressive
  return total <= 100
}, {
  message: "Total percentages must not exceed 100%"
})

// Type exports
export type FinancialPlanData = z.infer<typeof financialPlanSchema>
export type GoalData = z.infer<typeof goalSchema>
export type GoalFormData = z.infer<typeof goalFormSchema>
export type FinancialDataFormData = z.infer<typeof financialDataFormSchema>
export type RiskProfileFormData = z.infer<typeof riskProfileFormSchema>
export type ScenarioParametersData = z.infer<typeof scenarioParametersSchema>
export type RiskProfileData = z.infer<typeof riskProfileSchema>
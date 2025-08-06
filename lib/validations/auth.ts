// lib/validations/auth.ts
import { z } from "zod"

// Common email validation
const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Please enter a valid email address")
  .max(255, "Email must be less than 255 characters")
  .toLowerCase()
  .trim()

// Common password validation
const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters long")
  .max(128, "Password must be less than 128 characters")
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)"
  )

// Birth year validation
const birthYearSchema = z
  .string()
  .min(1, "Birth year is required")

// Login schema
export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

// Signup schema
export const signupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  birthYear: birthYearSchema,
})

// Type exports
export type LoginFormData = z.infer<typeof loginSchema>
export type SignupFormData = z.infer<typeof signupSchema>
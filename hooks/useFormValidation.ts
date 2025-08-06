// hooks/useFormValidation.ts
import { useState } from "react"
import { z } from "zod"

type ValidationErrors<T> = {
  [K in keyof T]?: string
}

export function useFormValidation<T extends Record<string, any>>(
  schema: z.ZodSchema<T>
) {
  const [errors, setErrors] = useState<ValidationErrors<T>>({})
  const [isValidating, setIsValidating] = useState(false)


  const validateForm = (data: T): { isValid: boolean; errors: ValidationErrors<T> } => {
    setIsValidating(true)

    try {
      schema.parse(data)
      setErrors({})
      setIsValidating(false)
      return { isValid: true, errors: {} }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formErrors: ValidationErrors<T> | any = {}

        error.issues.forEach((err) => {
          const path = err.path[0] as keyof T
          if (path) {
            formErrors[path] = err.message
          }
        })

        setErrors(formErrors)
        setIsValidating(false)
        return { isValid: false, errors: formErrors }
      }

      setIsValidating(false)
      return { isValid: false, errors: {} }
    }
  }

  const clearErrors = () => {
    setErrors({})
  }

  const clearFieldError = (name: keyof T) => {
    setErrors(prev => {
      const newErrors = { ...prev }
      delete newErrors[name]
      return newErrors
    })
  }

  return {
    errors,
    isValidating,
    validateForm,
    clearErrors,
    clearFieldError,
  }
}
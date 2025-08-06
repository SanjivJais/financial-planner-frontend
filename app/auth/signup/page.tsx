"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { toast } from "react-toastify"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import api from "@/lib/axios"
import { useFormValidation } from "@/hooks/useFormValidation"
import { signupSchema, type SignupFormData } from "@/lib/validations/auth"

const Login = () => {
  const router = useRouter()
  const { errors, validateForm } = useFormValidation(signupSchema)

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [birthYear, setBirthYear] = useState<string | undefined>(undefined)

  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  // Generate years from 1950 to current year
  const currentYear = new Date().getFullYear()
  const years = Array.from(
    { length: currentYear - 1949 },
    (_, i) => currentYear - i
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Validate form before submission
    const { isValid } = validateForm({
      ...formData,
      birthYear,
    } as SignupFormData)

    if (!isValid) {
      toast.error("Please fix the errors before submitting")
      return
    }
    setIsLoading(true)
    // console.log("I am in handle submit button.")

    try {
      const response = await api.post(`/api/Auth/register`, {
        ...formData,
        birthYear,
      })
      console.log(response)
      if (response.status === 200) {
        toast.success("Registrtation process Successful!")
        router.push("/auth/login")
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error("Registration process failed! Please try again.")
      }
    } finally {
      setIsLoading(false)
      setFormData({ email: "", password: "" })
      setBirthYear(undefined)
    }
  }
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <Card className="w-full shadow-lg border-0">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-foreground text-center">
              Create Account
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              {/* Image Side */}
              <div className="flex items-center justify-center">
                <div className="w-full max-w-lg">
                  <Image
                    alt="money image"
                    src="/money.png"
                    width={500}
                    height={500}
                    className="w-full h-auto"
                  />
                </div>
              </div>

              {/* Form Side */}
              <div className="w-full max-w-md mx-auto">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="text-sm font-medium text-foreground"
                    >
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      name="email"
                      placeholder="Your email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="h-12 px-4 bg-muted border-border focus:ring-2 focus:ring-primary"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-sm">{errors.email}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="password"
                      className="text-sm font-medium text-foreground"
                    >
                      Password
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      name="password"
                      placeholder="Create password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="h-12 px-4 bg-muted border-border focus:ring-2 focus:ring-primary"
                    />
                    {errors.password && (
                      <p className="text-red-500 text-sm">{errors.password}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="birthYear"
                      className="text-sm font-medium text-foreground"
                    >
                      Birth Year
                    </Label>
                    <Select
                      value={birthYear}
                      name="birthYear"
                      onValueChange={(value) => setBirthYear(value)}
                      required
                    >
                      <SelectTrigger className="w-full h-12 bg-muted border-border focus:ring-2 focus:ring-primary">
                        <SelectValue placeholder="Select birth year" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year.toString()}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.birthYear && (
                      <p className="text-red-500 text-sm">{errors.birthYear}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="h-10 bg-[#C49D28] px-10 hover:bg-financial-gold-hover text-black text-base transition-colors"
                  >
                    {isLoading ? "Signing up..." : "Sign Up"}
                  </Button>

                  <div className="pt-4">
                    <p className="text-muted-foreground">
                      Already have an account?{" "}
                      <Link
                        href="/auth/login"
                        className="text-financial-gold hover:underline font-medium"
                      >
                        Login
                      </Link>
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Login

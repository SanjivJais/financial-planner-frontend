"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { toast } from "react-toastify"
import LoadingPage from "@/app/loading"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import api from "@/lib/axios"
import { loginSchema } from "@/lib/validations/auth"
import { useFormValidation } from "@/hooks/useFormValidation"

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const { errors, validateForm } = useFormValidation(loginSchema)

  const router = useRouter()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  useEffect(() => {
    const token = localStorage.getItem("token")
    const user = localStorage.getItem("user")
    if (token && user && JSON.parse(user).isLogin) {
      router.push("/dashboard")
    } else {
      setCheckingAuth(false)
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Validate form before submission
    const { isValid } = validateForm(formData)

    if (!isValid) {
      toast.error("Please fix the errors before submitting")
      return
    }

    setIsLoading(true)

    try {
      const response = await api.post(`/api/Auth/login`, formData)
      console.log(response)
      if (response.status === 200) {
        toast.success("Login Successful!")
        localStorage.setItem("token", response.data.token)
        localStorage.setItem(
          "user",
          JSON.stringify({
            name: response.data.name,
            email: response.data.email,
            isLogin: true,
          })
        )
        localStorage.setItem("birthYear", response.data.birthYear)
        localStorage.setItem("userId", response.data.id)
        router.push("/dashboard")
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error("Login Failed!")
      }
    } finally {
      setIsLoading(false)
      setFormData({ email: "", password: "" })
    }
  }

  if (checkingAuth) {
    return <LoadingPage />
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <Card className="w-full shadow-lg border-0">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-foreground text-center">
              Login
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
                      placeholder="Your email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className={`h-12 px-4 bg-muted border-border focus:ring-2 focus:ring-primary ${
                        errors.email
                          ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                          : ""
                      }`}
                      aria-invalid={!!errors.email}
                      aria-describedby={
                        errors.email ? "email-error" : undefined
                      }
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
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                        className={`h-12 px-4 pr-12 bg-muted border-border focus:ring-2 focus:ring-primary ${
                          errors.password
                            ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                            : ""
                        }`}
                        aria-invalid={!!errors.password}
                        aria-describedby={
                          errors.password ? "password-error" : undefined
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-4 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-red-500 text-sm">{errors.password}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="h-10 bg-[#C49D28] px-10 hover:bg-financial-gold-hover text-black text-base transition-colors"
                  >
                    {isLoading ? "Logging in..." : "Login"}
                  </Button>

                  <div className="pt-4">
                    <p className="text-muted-foreground">
                      Don&apos;t have an account?{" "}
                      <Link
                        href="/auth/signup"
                        className="text-financial-gold hover:underline font-medium"
                      >
                        Sign up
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

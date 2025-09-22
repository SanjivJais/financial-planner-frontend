"use client"
import AppSidebar from "@/components/AppSideBar"
import MainDashBoard from "@/components/MainDashBoard"
import { SidebarProvider } from "@/components/ui/sidebar"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

const Dashboard = () => {
  const router = useRouter()
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      // Redirect to login if no token is found
      router.push("/auth/login")
    }
  })

  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="min-h-screen flex w-full bg-white">
            <MainDashBoard />
        {/* <main className="flex-1 flex">
          <div className="flex-1 p-6">
          </div>
        </main> */}
      </div>
    </SidebarProvider>
  )
}

export default Dashboard

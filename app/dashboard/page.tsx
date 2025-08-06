"use client"
import AppSidebar from "@/components/AppSideBar"
import MainDashBoard from "@/components/MainDashBoard"
import { SidebarProvider } from "@/components/ui/sidebar"

const Dashboard = () => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="min-h-screen flex w-full bg-white">
        <main className="flex-1 flex">
          <div className="flex-1 p-6">
            <MainDashBoard />
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}

export default Dashboard

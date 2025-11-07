"use client"
import React, { useState, useEffect } from "react"
import { Button } from "./ui/button"
import { Plus, Eye, Pencil, Trash, Loader2 } from "lucide-react"
import CreatePlanDialog from "./CreatePlan"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table"
import { Checkbox } from "./ui/checkbox"
import api from "@/lib/axios"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog"
import EditPlanSheet from "./EditPlans"
import { useRouter } from "next/navigation"

const Plans = () => {
  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState<boolean>(false)
  const [isEditPlanOpen, setIsEditPlanOpen] = useState<boolean>(false)
  const [editingPlan, setEditingPlan] = useState<any | null>(null)
  const [plans, setPlans] = useState<any[]>([])
  const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false)
  const [selectedPlan, setSelectedPlan] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false)
  const [planToDelete, setPlanToDelete] = useState<any | null>(null)
  const [isDeleting, setIsDeleting] = useState<boolean>(false)
  const router = useRouter()

  const getPlans = async () => {
    setIsLoading(true)
    const userId = localStorage.getItem("userId")
    if (userId) {
      try {
        const response = await api.get(`/api/Plans/getUserPlans/${userId}`)
        setPlans(response.data)
      } catch (error) {
        console.error("Error fetching plans:", error)
      } finally {
        setIsLoading(false)
      }
    } else {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    getPlans()
  }, [])

  const handleView = (plan :any) => {
    setSelectedPlan(plan)
    setIsSheetOpen(true)
  }

  const handleRowClick = (plan:any) => {
    // Store the selected plan data in localStorage
    localStorage.setItem("selectedPlanData", JSON.stringify(plan))
    // Navigate to dashboard
    router.push("/dashboard")
  }

  const handleEdit = (plan:any) => {
    setEditingPlan(plan)
    setIsEditPlanOpen(true)
  }

  const handleDeleteClick = (plan:any) => {
    setPlanToDelete(plan)
    setIsDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!planToDelete) return
    
    setIsDeleting(true)
    try {
      await api.delete(`/api/Plans/deletePlan/${planToDelete.id}`)
      setPlans(plans.filter((p) => p.id !== planToDelete.id))
      setIsDeleteDialogOpen(false)
      setPlanToDelete(null)
    } catch (error) {
      console.error("Error deleting plan:", error)
      alert("Failed to delete plan. Please try again.")
    } finally {
      setIsDeleting(false)
    }
  }
  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false)
    setPlanToDelete(null)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="sticky top-0 z-10 bg-white border-gray-200 pb-4 mb-6">
        {/* Dashboard Header */}
        <div className="flex py-2 items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Plans</h1>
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
      </div>
      {isLoading || plans.length === 0 ? (
        <div className="flex justify-center items-center h-64">
          {isLoading ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : (
            <div className="text-center text-muted-foreground">
              No plans found. Create a new one to get started.
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox />
                </TableHead>
                <TableHead>SN</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Goals Count</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.map((plan:any, index) => (
                <TableRow 
                  key={plan.id} 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleRowClick(plan)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox />
                  </TableCell>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{plan.planTitle}</TableCell>
                  <TableCell>{plan.planDescription || "N/A"}</TableCell>
                  <TableCell>{plan.goals.length}</TableCell>
                  <TableCell>
                    {new Date(plan.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleView(plan)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(plan)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(plan)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the plan "{planToDelete?.planTitle}". 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDeleteCancel} disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-red-500 hover:bg-red-600"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Plan Details</SheetTitle>
          </SheetHeader>
          <pre className="overflow-auto bg-gray-100 p-4 rounded-md">
            {JSON.stringify(selectedPlan, null, 2)}
          </pre>
        </SheetContent>
      </Sheet>
      <CreatePlanDialog
        open={isCreatePlanOpen}
        onOpenChange={setIsCreatePlanOpen}
        isEdit={true}
        getPlans={getPlans}
      />
      <EditPlanSheet
        open={isEditPlanOpen}
        onOpenChange={(open) => {
          setIsEditPlanOpen(open)
          if (!open) setEditingPlan(null)
        }}
        initialData={editingPlan}
        refreshPlans={getPlans}
      />
    </div>
  )
}

export default Plans
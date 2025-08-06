import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Loader2 } from "lucide-react"

interface WhatIfSheetProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export default function WhatIfSheet({
  isOpen,
  onOpenChange,
}: WhatIfSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-[800px]">
        <SheetHeader>
          <SheetTitle>What-If Analysis</SheetTitle>
          <SheetDescription>
            Running analysis on your investment scenario
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col items-center justify-center h-[400px] space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <div className="text-center space-y-2">
            <p className="text-lg font-medium">
              Analyzing Your Investment Strategy
            </p>
            <p className="text-sm text-muted-foreground">
              Please wait while we calculate different scenarios based on your
              parameters...
            </p>
          </div>

          <div className="w-full max-w-md space-y-2 mt-6">
            <div className="text-xs text-muted-foreground text-center">
              Processing steps:
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Loading market data</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Calculating risk scenarios</span>
              </div>
              <div className="flex items-center space-x-2">
                <Loader2 className="h-2 w-2 animate-spin text-primary" />
                <span>Running Monte Carlo simulation</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <span className="text-muted-foreground">
                  Generating recommendations
                </span>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

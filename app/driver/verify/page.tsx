"use client"
import { withDriverAuth } from "@/components/driver/DriverAuthWrapper"
import VerifyNav from "@/components/driver/VerifyNav"
import { ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const DriverVerify = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <VerifyNav />
      
      <div className="max-w-md mx-auto p-6">
        <h1 className="text-2xl font-bold mb-8">Personal Information</h1>
        
        {/* Personal Info Form */}
        <form className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="firstName">First Name</Label>
            <Input 
              id="firstName" 
              placeholder="Enter your first name" 
              required 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastName">Last Name</Label>
            <Input 
              id="lastName" 
              placeholder="Enter your last name" 
              required 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dob">Date of Birth</Label>
            <Input 
              id="dob" 
              type="date" 
              required 
            />
          </div>

          {/* Form Footer */}
          <div className="flex items-center justify-between pt-8 border-t mt-10">
            <span className="text-sm text-gray-500">1 of 5</span>
            <Button type="submit" className="bg-yellow-400 hover:bg-yellow-500 text-black">
              Next <ChevronRight className="ml-2" size={16} />
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default withDriverAuth(DriverVerify)
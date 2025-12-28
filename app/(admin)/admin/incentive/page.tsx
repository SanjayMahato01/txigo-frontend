"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import toast from 'react-hot-toast'

interface Incentive {
  _id: string
  vendor: {
    _id: string
    username: string
  }
  amount: string
  description: string
  createdAt: string
}

interface Vendor {
  _id: string
  username: string
}

interface HistoryItem {
  _id: string
  description: string
  createdAt: string
  HistoryType: string
}

const IncentivePage = () => {
  const [incentives, setIncentives] = useState<Incentive[]>([])
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    vendor: '',
    amount: '',
    description: ''
  })
  const [histories, setHistories] = useState<HistoryItem[]>([])
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false)

  useEffect(() => {
    fetchIncentives()
    fetchVendors()
  }, [])

  const fetchIncentives = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/incentive/getAllIncentive`)
      const data = await response.json()
      if (data.success) {
        setIncentives(data.data)
        
      }
    } catch (error) {
      console.error('Error fetching incentives:', error)
      toast.error("Failed to fetch incentives")
    } finally {
      setLoading(false)
    }
  }

  const fetchVendors = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getAll`)
      const data = await response.json()
      if (data.success) {
        setVendors(data.data)
      }
    } catch (error) {
      console.error('Error fetching vendors:', error)
      toast.error("Failed to fetch vendors")
    }
  }

  const fetchHistory = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/history/getHistoryByType?type=Incentive`)
      const data = await response.json()
      if (data.success) {
        setHistories(data.data)
      }
    } catch (error) {
      console.error('Error fetching history:', error)
      toast.error("Failed to fetch history")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      vendor: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.vendor || !formData.amount || !formData.description) {
      toast.error("All fields are required")
      return
    }

    try {
      // First create the incentive
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/incentive/createIncentive`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (data.success) {
        // Then create history record
        await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/history/createHistory`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            HistoryType: 'Incentive',
            description: `New incentive created for vendor ${vendors.find(v => v._id === formData.vendor)?.username} (Amount: ${formData.amount})`
          })
        })

        toast.success("Incentive created successfully")
        fetchIncentives()
        setIsDialogOpen(false)
        setFormData({
          vendor: '',
          amount: '',
          description: ''
        })
      } else {
        throw new Error(data.message)
      }
    } catch (error) {
      console.error('Error creating incentive:', error)
      toast.error("Failed to create incentive")
    }
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Incentives Management</h1>
        <div className="flex gap-4">
          <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={() => fetchHistory()}>
                View History
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Incentive History</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {histories.length > 0 ? (
                  histories.map((history) => (
                    <div key={history._id} className="p-4 border rounded-lg">
                      <div className="font-medium">{history.description}</div>
                      <div className="text-sm text-gray-500 mt-1">
                        {formatDateTime(history.createdAt)}
                        <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {history.HistoryType}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No history records found
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>Add Incentive</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Incentive</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="vendor">Vendor</Label>
                  <Select onValueChange={handleSelectChange} value={formData.vendor}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a vendor" />
                    </SelectTrigger>
                    <SelectContent>
                      {vendors.map(vendor => (
                        <SelectItem key={vendor._id} value={vendor._id}>
                          {vendor.username}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input 
                    id="amount" 
                    name="amount" 
                    type="text" 
                    value={formData.amount}
                    onChange={handleInputChange}
                    placeholder="Enter amount" 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input 
                    id="description" 
                    name="description" 
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Enter description" 
                  />
                </div>
                
                <Button type="submit" className="w-full">
                  Create Incentive
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p>Loading incentives...</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableCaption>A list of recent incentives.</TableCaption>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="font-medium">Vendor</TableHead>
                <TableHead className="font-medium">Amount</TableHead>
                <TableHead className="font-medium">Description</TableHead>
                <TableHead className="font-medium">Date & Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incentives.length > 0 ? (
                incentives.map((incentive) => (
                  <TableRow key={incentive._id} className="hover:bg-gray-50">
                    <TableCell>{incentive.vendor?.username || 'N/A'}</TableCell>
                    <TableCell>{incentive.amount}</TableCell>
                    <TableCell className="max-w-xs truncate">{incentive.description}</TableCell>
                    <TableCell>
                      {formatDateTime(incentive.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                    No incentives found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

export default IncentivePage
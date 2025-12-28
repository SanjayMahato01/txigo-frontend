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

interface Bonus {
  _id: string
  vendor: {
    _id: string
    username: string
  }
  amount: string
  reason: string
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

const BonusPage = () => {
  const [bonuses, setBonuses] = useState<Bonus[]>([])
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    vendor: '',
    amount: '',
    reason: ''
  })
  const [histories, setHistories] = useState<HistoryItem[]>([])
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false)

  useEffect(() => {
    fetchBonuses()
    fetchVendors()
  }, [])

  const fetchBonuses = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/bonus/getAllBonus`)
      const data = await response.json()
      if (data.success) {
        setBonuses(data.data)
        
      }
    } catch (error) {
      console.error('Error fetching bonuses:', error)
      toast.error("Failed to fetch bonuses")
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/history/getHistoryByType?type=Bonus`)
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
    
    if (!formData.vendor || !formData.amount || !formData.reason) {
      toast.error("All fields are required")
      return
    }

    try {
      // First create the bonus
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/bonus/createBonus`, {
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
            HistoryType: 'Bonus',
            description: `New bonus created for vendor ${vendors.find(v => v._id === formData.vendor)?.username} (Amount: ${formData.amount})`
          })
        })

        toast.success("Bonus created successfully")
        fetchBonuses()
        setIsDialogOpen(false)
        setFormData({
          vendor: '',
          amount: '',
          reason: ''
        })
      } else {
        throw new Error(data.message)
      }
    } catch (error) {
      console.error('Error creating bonus:', error)
      toast.error("Failed to create bonus")
    }
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Bonuses Management</h1>
        <div className="flex gap-4">
          <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={() => fetchHistory()}>
                View History
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Bonus History</DialogTitle>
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
              <Button>Add Bonus</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Bonus</DialogTitle>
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
                  <Label htmlFor="reason">Reason</Label>
                  <Input 
                    id="reason" 
                    name="reason" 
                    value={formData.reason}
                    onChange={handleInputChange}
                    placeholder="Enter reason for bonus" 
                  />
                </div>
                
                <Button type="submit" className="w-full">
                  Create Bonus
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p>Loading bonuses...</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableCaption>A list of recent bonuses.</TableCaption>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="font-medium">Vendor</TableHead>
                <TableHead className="font-medium">Amount</TableHead>
                <TableHead className="font-medium">Reason</TableHead>
                <TableHead className="font-medium">Date & Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bonuses.length > 0 ? (
                bonuses.map((bonus) => (
                  <TableRow key={bonus._id} className="hover:bg-gray-50">
                    <TableCell>{bonus.vendor?.username || 'N/A'}</TableCell>
                    <TableCell>{bonus.amount}</TableCell>
                    <TableCell className="max-w-xs truncate">{bonus.reason}</TableCell>
                    <TableCell>
                      {formatDateTime(bonus.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                    No bonuses found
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

export default BonusPage
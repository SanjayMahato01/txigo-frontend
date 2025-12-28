"use client"

import { useState, useEffect } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import toast from 'react-hot-toast'

interface Driver {
  _id: string;
  driverName: string;
  driverVendor: {
    _id: string;
    username: string;
  };
  driverAddress: string;
  driverMobileNo: string;
  driverEmail: string;
  alternativeName: string;
  alternativePhone: string;
  relationshipWithAlternative: string;
  aadharNumber: string;
  panNumber: string;
  drivingLicenseNumber: string;
  drivingLicenseValidity: string;
  status: "Approved" | "Pending" | "Rejected";
  nps: string;
}

interface Vendor {
  _id: string;
  username: string;
}

const AllDrivers = () => {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [filteredDrivers, setFilteredDrivers] = useState<Driver[]>([])
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState<Partial<Driver>>({})
  const [filters, setFilters] = useState({
    vendor: 'all',
    status: 'all'
  })

  useEffect(() => {
    fetchDrivers()
    fetchVendors()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [drivers, filters])

  const fetchDrivers = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/getAll`)
      const data = await response.json()
      if (data.success) {
        setDrivers(data.data)
        setFilteredDrivers(data.data) // Initialize filteredDrivers with all drivers
        toast.success("Drivers loaded successfully")
      } else {
        toast.error(data.message || "Failed to fetch drivers")
      }
    } catch (error) {
      toast.error("Failed to fetch drivers. Please try again.")
      console.error("Error fetching drivers:", error)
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
      console.error("Error fetching vendors:", error)
    }
  }

  const applyFilters = () => {
    let result = [...drivers]
    
    // Apply vendor filter
    if (filters.vendor !== 'all') {
      result = result.filter(driver => 
        driver.driverVendor && driver.driverVendor._id === filters.vendor
      )
    }
    
    // Apply status filter
    if (filters.status !== 'all') {
      result = result.filter(driver => driver.status === filters.status)
    }
    
    setFilteredDrivers(result)
  }

  const handleFilterChange = (name: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const resetFilters = () => {
    setFilters({
      vendor: 'all',
      status: 'all'
    })
    setFilteredDrivers(drivers) // Reset to show all drivers
  }

  const handleUpdateDriver = async () => {
    if (!selectedDriver) return
    
    const updatePromise = new Promise(async (resolve, reject) => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/updateOne/${selectedDriver._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        })
        
        const data = await response.json()
        
        if (data.success) {
          fetchDrivers()
          setEditMode(false)
          resolve("Driver updated successfully")
        } else {
          reject(data.message || "Failed to update driver")
        }
      } catch (error) {
        reject("Failed to update driver. Please try again.")
      }
    })

    toast.promise(
      updatePromise,
      {
        loading: 'Updating driver...',
        success: (message) => message as string,
        error: (err) => err as string,
      }
    )
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleStatusChange = (status: "Approved" | "Pending" | "Rejected") => {
    setFormData(prev => ({
      ...prev,
      status
    }))
  }

  const openEditDialog = (driver: Driver) => {
    setSelectedDriver(driver)
    setFormData({
      driverName: driver.driverName,
      driverMobileNo: driver.driverMobileNo,
      driverEmail: driver.driverEmail,
      status: driver.status,
      nps: driver.nps,
    })
    setEditMode(true)
  }

  const openViewDialog = (driver: Driver) => {
    setSelectedDriver(driver)
    setEditMode(false)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return <Badge className="bg-green-500 hover:bg-green-600">{status}</Badge>
      case "Pending":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">{status}</Badge>
      case "Rejected":
        return <Badge className="bg-red-500 hover:bg-red-600">{status}</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">All Drivers</h1>
      
      {/* Filter Section */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="w-full md:w-auto">
          <Select 
            value={filters.vendor}
            onValueChange={(value) => handleFilterChange('vendor', value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by vendor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Vendors</SelectItem>
              {vendors.map(vendor => (
                <SelectItem key={vendor._id} value={vendor._id}>
                  {vendor.username}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="w-full md:w-auto">
          <Select 
            value={filters.status}
            onValueChange={(value) => handleFilterChange('status', value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Approved">Approved</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <Button variant="outline" onClick={resetFilters}>
          Reset Filters
        </Button>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>NPS</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDrivers.length > 0 ? (
              filteredDrivers.map((driver) => (
                <TableRow key={driver._id}>
                  <TableCell>{driver.driverName}</TableCell>
                  <TableCell>{driver.driverVendor?.username || 'N/A'}</TableCell>
                  <TableCell>{driver.driverMobileNo}</TableCell>
                  <TableCell>{driver.driverEmail}</TableCell>
                  <TableCell>{getStatusBadge(driver.status)}</TableCell>
                  <TableCell>{driver.nps}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openViewDialog(driver)}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(driver)}>
                          Edit
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-4">
                  No drivers found matching your filters
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {/* View/Edit Dialog */}
      <Dialog open={!!selectedDriver} onOpenChange={(open) => !open && setSelectedDriver(null)}>
        {selectedDriver && (
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                {editMode ? 'Edit Driver' : 'Driver Details'}
              </DialogTitle>
            </DialogHeader>
            
            {editMode ? (
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="driverName" className="text-right">
                    Name
                  </Label>
                  <Input
                    id="driverName"
                    name="driverName"
                    value={formData.driverName || selectedDriver.driverName}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="driverMobileNo" className="text-right">
                    Mobile
                  </Label>
                  <Input
                    id="driverMobileNo"
                    name="driverMobileNo"
                    value={formData.driverMobileNo || selectedDriver.driverMobileNo}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="driverEmail" className="text-right">
                    Email
                  </Label>
                  <Input
                    id="driverEmail"
                    name="driverEmail"
                    value={formData.driverEmail || selectedDriver.driverEmail}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="nps" className="text-right">
                    NPS
                  </Label>
                  <Input
                    id="nps"
                    name="nps"
                    value={formData.nps || selectedDriver.nps}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">
                    Status
                  </Label>
                  <div className="col-span-3 flex gap-2">
                    <Button
                      variant={formData.status === 'Approved' ? 'default' : 'outline'}
                      onClick={() => handleStatusChange('Approved')}
                    >
                      Approved
                    </Button>
                    <Button
                      variant={formData.status === 'Pending' ? 'default' : 'outline'}
                      onClick={() => handleStatusChange('Pending')}
                    >
                      Pending
                    </Button>
                    <Button
                      variant={formData.status === 'Rejected' ? 'default' : 'outline'}
                      onClick={() => handleStatusChange('Rejected')}
                    >
                      Rejected
                    </Button>
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setEditMode(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleUpdateDriver}>
                    Save Changes
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-semibold">
                    Name
                  </Label>
                  <div className="col-span-3">{selectedDriver.driverName}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-semibold">
                    Vendor
                  </Label>
                  <div className="col-span-3">{selectedDriver.driverVendor?.username || 'N/A'}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-semibold">
                    Mobile
                  </Label>
                  <div className="col-span-3">{selectedDriver.driverMobileNo}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-semibold">
                    Email
                  </Label>
                  <div className="col-span-3">{selectedDriver.driverEmail}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-semibold">
                    Status
                  </Label>
                  <div className="col-span-3">{getStatusBadge(selectedDriver.status)}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-semibold">
                    NPS
                  </Label>
                  <div className="col-span-3">{selectedDriver.nps}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-semibold">
                    Aadhar Number
                  </Label>
                  <div className="col-span-3">{selectedDriver.aadharNumber}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-semibold">
                    PAN Number
                  </Label>
                  <div className="col-span-3">{selectedDriver.panNumber}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-semibold">
                    License Number
                  </Label>
                  <div className="col-span-3">{selectedDriver.drivingLicenseNumber}</div>
                </div>
                <div className="flex justify-end mt-4">
                  <Button onClick={() => {
                    setEditMode(true)
                    setFormData({
                      driverName: selectedDriver.driverName,
                      driverMobileNo: selectedDriver.driverMobileNo,
                      driverEmail: selectedDriver.driverEmail,
                      status: selectedDriver.status,
                      nps: selectedDriver.nps,
                    })
                  }}>
                    Edit Driver
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}

export default AllDrivers
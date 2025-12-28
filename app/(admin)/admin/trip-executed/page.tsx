"use client"

import { useState, useEffect } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { format } from "date-fns"

interface TripExecuted {
  _id: string
  bookingId: string
  amount: string
  carType: string
  startDate: string
  startTime: string
  endDate: string
  endTime: string
  status: "not-billed" | "billed" | "cancelled"
  cashCollected: string
  vendorCost: string
  finalAmount: string
  driver: {
    _id: string
    driverName: string
    driverMobileNo: string
  }
  vendor: {
    _id: string
    BusinessName: string
    phone: string
  }
  createdAt: string
  updatedAt: string
}

export default function TripExecuted() {
  const [trips, setTrips] = useState<TripExecuted[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedTrip, setSelectedTrip] = useState<TripExecuted | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/tripExecuted/getAllTripExecuted`)
        const data = await response.json()
        if (data.success) {
          setTrips(data.data)
        } else {
          setError(data.message)
        }
      } catch (err) {
        setError("Failed to fetch trips")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchTrips()
  }, [])

  const filteredTrips = trips.filter(trip =>
    trip.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.driver.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.vendor.BusinessName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "billed":
        return <Badge className="bg-green-500 hover:bg-green-600">Billed</Badge>
      case "not-billed":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Not Billed</Badge>
      case "cancelled":
        return <Badge className="bg-red-500 hover:bg-red-600">Cancelled</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const formatDateTime = (date: string, time: string) => {
    try {
      const dateObj = new Date(`${date}T${time}`)
      return format(dateObj, "PPp")
    } catch {
      return `${date} ${time}`
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-500">{error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Executed Trips</CardTitle>
              <CardDescription>List of all completed trips</CardDescription>
            </div>
            <Input
              placeholder="Search trips..."
              className="max-w-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Car Type</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Start Date/Time</TableHead>
                  <TableHead>End Date/Time</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTrips.length > 0 ? (
                  filteredTrips.map((trip) => (
                    <TableRow key={trip._id}>
                      <TableCell>{trip.bookingId}</TableCell>
                      <TableCell>{trip.carType}</TableCell>
                      <TableCell>{trip.driver.driverName}</TableCell>
                      <TableCell>{trip.vendor.BusinessName}</TableCell>
                      <TableCell>
                        {formatDateTime(trip.startDate, trip.startTime)}
                      </TableCell>
                      <TableCell>
                        {formatDateTime(trip.endDate, trip.endTime)}
                      </TableCell>
                      <TableCell>₹{trip.finalAmount}</TableCell>
                      <TableCell>{getStatusBadge(trip.status)}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedTrip(trip)
                            setIsDialogOpen(true)
                          }}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      No trips found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Trip Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Trip Details</DialogTitle>
          </DialogHeader>
          {selectedTrip && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium">Booking ID</h3>
                  <p>{selectedTrip.bookingId}</p>
                </div>
                <div>
                  <h3 className="font-medium">Car Type</h3>
                  <p>{selectedTrip.carType}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium">Start Date/Time</h3>
                  <p>{formatDateTime(selectedTrip.startDate, selectedTrip.startTime)}</p>
                </div>
                <div>
                  <h3 className="font-medium">End Date/Time</h3>
                  <p>{formatDateTime(selectedTrip.endDate, selectedTrip.endTime)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium">Driver</h3>
                  <p>{selectedTrip.driver.driverName}</p>
                  <p className="text-sm text-muted-foreground">{selectedTrip.driver.driverMobileNo}</p>
                </div>
                <div>
                  <h3 className="font-medium">Vendor</h3>
                  <p>{selectedTrip.vendor.BusinessName}</p>
                  <p className="text-sm text-muted-foreground">{selectedTrip.vendor.phone}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <h3 className="font-medium">Amount</h3>
                  <p>₹{selectedTrip.amount}</p>
                </div>
                <div>
                  <h3 className="font-medium">Vendor Cost</h3>
                  <p>₹{selectedTrip.vendorCost}</p>
                </div>
                <div>
                  <h3 className="font-medium">Final Amount</h3>
                  <p>₹{selectedTrip.finalAmount}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium">Cash Collected</h3>
                  <p>₹{selectedTrip.cashCollected}</p>
                </div>
                <div>
                  <h3 className="font-medium">Status</h3>
                  <p>{getStatusBadge(selectedTrip.status)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium">Created At</h3>
                  <p>{format(new Date(selectedTrip.createdAt), "PPpp")}</p>
                </div>
                <div>
                  <h3 className="font-medium">Last Updated</h3>
                  <p>{format(new Date(selectedTrip.updatedAt), "PPpp")}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
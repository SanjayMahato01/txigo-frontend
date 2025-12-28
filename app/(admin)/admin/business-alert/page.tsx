"use client"

import { useState, useEffect } from 'react'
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
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

interface Order {
  _id: string;
  name: string;
  phone: string;
  email: string;
  pickup: string;
  drop: string;
  pickupDate: string;
  pickupTime: string;
  ridefare: string;
  bookingId: string;
  carType: string;
  broadcastStatus: string;
  vendor?: {
    BusinessName: string;
    phone: string;
    email: string;
  };
  driver?: {
    driverName: string;
    driverMobileNo: string;
  };
  createdAt: string;
}

export default function BusinessAlert() {
  const [missedBroadcasts, setMissedBroadcasts] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    const fetchMissedBroadcasts = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/getAllMissedBordcast`)
        const data = await response.json()
        if (data.success) {
          setMissedBroadcasts(data.data)
        }
      } catch (error) {
        console.error("Error fetching missed broadcasts:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchMissedBroadcasts()
  }, [])

  const handleRowClick = (order: Order) => {
    setSelectedOrder(order)
    setIsDialogOpen(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <h1 className="text-2xl font-bold mb-6">Missed Broadcasts</h1>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Missed Broadcasts</h1>
      
      {missedBroadcasts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No missed broadcasts found</p>
        </div>
      ) : (
        <Table>
          <TableCaption>A list of recently missed broadcasts.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Booking ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Pickup</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {missedBroadcasts.map((order) => (
              <TableRow 
                key={order._id} 
                className="cursor-pointer hover:bg-gray-50"
                onClick={() => handleRowClick(order)}
              >
                <TableCell className="font-medium">{order.bookingId}</TableCell>
                <TableCell>{order.name}</TableCell>
                <TableCell>{order.pickup}</TableCell>
                <TableCell>{formatDate(order.pickupDate)}</TableCell>
                <TableCell>{order.vendor?.BusinessName || 'N/A'}</TableCell>
                <TableCell>₹{order.ridefare}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="font-semibold">Customer Information</h3>
                <p><span className="text-gray-500">Name:</span> {selectedOrder.name}</p>
                <p><span className="text-gray-500">Phone:</span> {selectedOrder.phone}</p>
                <p><span className="text-gray-500">Email:</span> {selectedOrder.email}</p>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-semibold">Ride Information</h3>
                <p><span className="text-gray-500">Pickup:</span> {selectedOrder.pickup}</p>
                <p><span className="text-gray-500">Drop:</span> {selectedOrder.drop || 'N/A'}</p>
                <p><span className="text-gray-500">Date:</span> {formatDate(selectedOrder.pickupDate)}</p>
                <p><span className="text-gray-500">Time:</span> {selectedOrder.pickupTime}</p>
                <p><span className="text-gray-500">Car Type:</span> {selectedOrder.carType}</p>
                <p><span className="text-gray-500">Amount:</span> ₹{selectedOrder.ridefare}</p>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-semibold">Vendor Information</h3>
                <p><span className="text-gray-500">Business:</span> {selectedOrder.vendor?.BusinessName || 'N/A'}</p>
                <p><span className="text-gray-500">Phone:</span> {selectedOrder.vendor?.phone || 'N/A'}</p>
                <p><span className="text-gray-500">Email:</span> {selectedOrder.vendor?.email || 'N/A'}</p>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-semibold">Driver Information</h3>
                {selectedOrder.driver ? (
                  <>
                    <p><span className="text-gray-500">Name:</span> {selectedOrder.driver.driverName}</p>
                    <p><span className="text-gray-500">Phone:</span> {selectedOrder.driver.driverMobileNo}</p>
                  </>
                ) : (
                  <p>No driver assigned</p>
                )}
              </div>
              
              <div className="col-span-2 pt-4 flex justify-end">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface Order {
  _id: string;
  bookingId: string;
  name: string;
  phone: string;
  pickup: string;
  drop: string;
  pickupDate: string;
  pickupTime: string;
  ridefare: string;
  bookingStatus: string;
  rideStatus: string;
  carType: string;
  createdAt: string;
}

interface DriverBookingHistoryModalProps {
  driverId: string;
  children: React.ReactNode;
}

export function DriverBookingHistoryModal({ driverId, children }: DriverBookingHistoryModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchDriverOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/getOrdersByDriver/${driverId}`);
      const data = await response.json();
      if (data.success) {
        setOrders(data.data);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Failed to fetch booking history");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchDriverOrders();
    }
  }, [open, driverId]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "booked":
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-md">Booked</span>;
      case "cancelled":
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-md">Cancelled</span>;
      case "pending":
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-md">Pending</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-md">{status}</span>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Booking History</DialogTitle>
        </DialogHeader>
        
        {loading ? (
          <div className="flex justify-center py-8">
            <p>Loading booking history...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex justify-center py-8">
            <p>No booking history found for this driver</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Pickup</TableHead>
                    <TableHead>Drop</TableHead>
                    <TableHead>Pickup Date</TableHead>
                    <TableHead>Car Type</TableHead>
                    <TableHead>Fare</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ride Status</TableHead>
                    <TableHead>Booked On</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order._id}>
                      <TableCell className="font-medium">{order.bookingId}</TableCell>
                      <TableCell>
                        <div>{order.name}</div>
                        <div className="text-sm text-muted-foreground">{order.phone}</div>
                      </TableCell>
                      <TableCell>{order.pickup}</TableCell>
                      <TableCell>{order.drop || '-'}</TableCell>
                      <TableCell>
                        {formatDate(order.pickupDate)} {order.pickupTime}
                      </TableCell>
                      <TableCell>{order.carType}</TableCell>
                      <TableCell>₹{order.ridefare}</TableCell>
                      <TableCell>{getStatusBadge(order.bookingStatus)}</TableCell>
                      <TableCell>
                        {order.rideStatus === "completed" ? (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md">Completed</span>
                        ) : order.rideStatus === "running" ? (
                          <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-md">Running</span>
                        ) : (
                          <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-md">Not Started</span>
                        )}
                      </TableCell>
                      <TableCell>{formatDate(order.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
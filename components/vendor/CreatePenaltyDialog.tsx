'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useState } from 'react'

interface CreatePenaltyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    bookingId: string;
    amount: string;
    description: string;
    driver: string;
  }) => void;
  orders: Array<{
    _id: string;
    bookingId: string;
    driver: {
      _id: string;
      driverName: string;
      driverMobileNo : string;
    };
  }>;
}

export default function CreatePenaltyDialog({ open, onOpenChange, onSubmit, orders }: CreatePenaltyDialogProps) {
  const [formData, setFormData] = useState({
    bookingId: '',
    amount: '',
    description: '',
    driver: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSelectOrder = (orderId: string) => {
    const selectedOrder = orders.find(order => order._id === orderId)
    if (selectedOrder) {
      setFormData({
        bookingId: selectedOrder.bookingId,
        driver: selectedOrder.driver._id,
        amount: '',
        description: ''
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      ...formData,
      amount: formData.amount,
      description: formData.description
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Penalty</DialogTitle>
            <DialogDescription>
              Fill in the details for the new penalty.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="order" className="text-right">
                Order
              </Label>
              <Select onValueChange={handleSelectOrder}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select an order" />
                </SelectTrigger>
                <SelectContent>
                  {orders.map(order => (
                    <SelectItem key={order._id} value={order._id}>
                      {order.bookingId} - {order.driver.driverName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="bookingId" className="text-right">
                Booking ID
              </Label>
              <Input
                id="bookingId"
                name="bookingId"
                value={formData.bookingId}
                onChange={handleChange}
                className="col-span-3"
                readOnly
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="amount" className="text-right">
                Amount (₹)
              </Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                value={formData.amount}
                onChange={handleChange}
                className="col-span-3"
                required
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Description
              </Label>
              <Input
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="col-span-3"
                required
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button type="submit">Create Penalty</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
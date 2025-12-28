'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import toast from 'react-hot-toast';
import OrderDetails from '@/components/admin/assignOrder';

interface Order {
  _id: string;
  name: string;
  phone: string;
  email: string;
  pickup: string;
  drop?: string;
  pickupDate: string;
  pickupTime: string;
  carType: string;
  returnDate?: string;
  ridefare: string;
  rideOtp: string;
  orderType: string;
  advancePayment?: string;
  distance?: string;
  nightAllowence?: string;
  extraHr?: string;
  extraKm?: string;
  waitingCharge?: string;
  bookingId: string;
  bookingStatus: string;
  pinCode?: string;
  luggage?: string;
  carModel?: string;
  petAllowance?: string;
  refundable?: string;
  chauffeurs?: string;
  dueAmount?: string;
  rideStatus: string;
  verifyOtpTime?: string;
  rideEnd?: string;
  vehicleType: string;
  wayType: string;
  pilotAllocationStatus: string;
  coupon?: string;
  packages?: string;
  companyShare?: string;
  driverShare?: string;
  paymentMethod: string;
  paymentStatus?: string;
  zeroCommisionBooking: boolean;
  otpVerificationStatus: boolean;
  tollCharges: string;
  advancePaymentConfirmation: boolean;
  paymentCollectionTime?: string;
  rideStartTime?: string;
  rideEndTime?: string;
  bookingFrom: string;
  cancelReason?: string;
  vendorReason?: string;
}

export default function OrderDetailPage() {
  const params = useParams();
  const id = params?.Id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();


  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/orders/${id}`);
        if (!res.ok) {
          throw new Error('Failed to fetch order');
        }
        const data = await res.json();
        setOrder(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this order?')) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/orders/${id}`, {
          method: 'DELETE',
        });

        if (!res.ok) {
          throw new Error('Failed to delete order');
        }

        await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/history/createHistory`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            HistoryType: 'Order',
            description: `Order deleted name: ${order?.name} (Phone: ${order?.phone})`,
          }),
        });

        router.push('/admin/orders');
      } catch (err: any) {
        setError(err.message);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;

    setOrder(prev => {
      if (!prev) return null;

      if (type === 'checkbox') {
        const checked = (e.target as HTMLInputElement).checked;
        return {
          ...prev,
          [name]: checked
        };
      }

      return {
        ...prev,
        [name]: value
      };
    });
  };

  const handleAddonChange = (field: string) => {
    setOrder(prev => {
      if (!prev) return null;
      const currentValue = prev[field as keyof Order] as string;
      const newValue = currentValue === "0" ?
        (field === 'luggage' ? '750' :
          field === 'carModel' ? '500' :
            field === 'petAllowance' ? '750' :
              field === 'refundable' ? '595' : '249') : "0";

      return {
        ...prev,
        [field]: newValue
      };
    });
  };

  const formatDateForInput = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
  };

  const formatDateForDisplay = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const handleSave = async () => {
    if (!order) return;

    try {
      setIsSaving(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/orders/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(order),
      });

      if (!res.ok) {
        throw new Error('Failed to update order');
      }

      const data = await res.json();
      setOrder(data);

      await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/history/createHistory`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          HistoryType: 'Order',
          description: `Order updated name: ${order.name} (Phone: ${order.phone})`,
        }),
      });

      toast.success('Order updated successfully!');
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to update order');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
        <strong className="font-bold">Error: </strong>
        <span className="block sm:inline">{error}</span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded">
        Order not found
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Edit Order</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer Information */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Name</label>
                <input
                  type="text"
                  name="name"
                  value={order.name}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={order.phone}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Email</label>
                <input
                  type="email"
                  name="email"
                  value={order.email}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
            </div>

            {/* Ride Information */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Pickup Location</label>
                <input
                  type="text"
                  name="pickup"
                  value={order.pickup}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Drop Location</label>
                <input
                  type="text"
                  name="drop"
                  value={order.drop || ''}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Pin Code</label>
                <input
                  type="text"
                  name="pinCode"
                  value={order.pinCode || ''}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Date/Time Information */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Pickup Date</label>
                <input
                  type="datetime-local"
                  name="pickupDate"
                  value={formatDateForInput(order.pickupDate)}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
                <p className="text-xs text-gray-500">Current: {formatDateForDisplay(order.pickupDate)}</p>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Pickup Time</label>
                <input
                  type="time"
                  name="pickupTime"
                  value={order.pickupTime}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Return Date</label>
                <input
                  type="datetime-local"
                  name="returnDate"
                  value={formatDateForInput(order.returnDate)}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
                {order.returnDate && (
                  <p className="text-xs text-gray-500">Current: {formatDateForDisplay(order.returnDate)}</p>
                )}
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Payment Collection Time</label>
                <input
                  type="datetime-local"
                  name="paymentCollectionTime"
                  value={formatDateForInput(order.paymentCollectionTime)}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
                {order.paymentCollectionTime && (
                  <p className="text-xs text-gray-500">Current: {formatDateForDisplay(order.paymentCollectionTime)}</p>
                )}
              </div>
            </div>
          </div>

          {/* Additional Sections */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Booking Information */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Booking ID</label>
                <input
                  type="text"
                  name="bookingId"
                  value={order.bookingId}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm text-gray-500">Car Type</label>
                <select
                  name="carType"
                  value={order.carType || ""}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="">Select Car Type</option>
                  <option value="MINI/HATCHBACK">MINI / HATCHBACK</option>
                  <option value="SEDAN">SEDAN</option>
                  <option value="SUV">SUV</option>
                  <option value="SUV+">SUV+</option>
                  <option value="13 SEATER TRAVELLER">13 SEATER TRAVELLER</option>
                  <option value="17 SEATER TRAVELLER">17 SEATER TRAVELLER</option>
                  <option value="24 SEATER TRAVELLER">24 SEATER TRAVELLER</option>
                </select>

              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Order Type</label>
                <select
                  name="orderType"
                  value={order.orderType}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="One Way">One Way</option>
                  <option value="Round Trip">Round Trip</option>
                  <option value="Local">Local</option>
                  <option value="Airport Transfer">Airport Transfer</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Vehicle Type</label>
                <input
                  type="text"
                  name="vehicleType"
                  value={order.vehicleType}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Way Type</label>
                <select
                  name="wayType"
                  value={order.wayType}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="One Way">One Way</option>
                  <option value="Round Trip">Round Trip</option>
                </select>
              </div>
            </div>

            {/* Payment Information */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Ride Fare</label>
                <input
                  type="text"
                  name="ridefare"
                  value={order.ridefare}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Advance Payment</label>
                <input
                  type="text"
                  name="advancePayment"
                  value={order.advancePayment || ''}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Due Amount</label>
                <input
                  type="text"
                  name="dueAmount"
                  value={order.dueAmount || ''}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Payment Method</label>
                <select
                  name="paymentMethod"
                  value={order.paymentMethod}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="Cash">Cash</option>
                  <option value="Online">Online</option>
                  <option value="Card">Card</option>
                </select>
              </div>
            </div>
          </div>

          {/* Status Information */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Booking Status</label>
                <select
                  name="bookingStatus"
                  value={order.bookingStatus}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="pending">Pending</option>
                  <option value="booked">Booked</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Ride Status</label>
                <select
                  name="rideStatus"
                  value={order.rideStatus}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="not-started">Not Started</option>
                  <option value="running">Running</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Pilot Allocation Status</label>
                <input
                  type="text"
                  name="pilotAllocationStatus"
                  value={order.pilotAllocationStatus}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-500">Booking From</label>
                <input
                  type="text"
                  name="bookingFrom"
                  value={order.bookingFrom}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Add-on Services */}
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-4">Add-on Services</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={order.luggage !== "0"}
                  onChange={() => handleAddonChange('luggage')}
                  className="h-4 w-4"
                />
                <label className="text-sm">
                  Assured luggage space (either carrier or boot space) for Rs. 750
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={order.carModel !== "0"}
                  onChange={() => handleAddonChange('carModel')}
                  className="h-4 w-4"
                />
                <label className="text-sm">
                  Confirm Car Model 2022 or above for Rs. 500
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={order.petAllowance !== "0"}
                  onChange={() => handleAddonChange('petAllowance')}
                  className="h-4 w-4"
                />
                <label className="text-sm">
                  Pet Allowance for Rs. 750
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={order.refundable !== "0"}
                  onChange={() => handleAddonChange('refundable')}
                  className="h-4 w-4"
                />
                <label className="text-sm">
                  Upgrade to Refundable booking (100% refund for cancellation before 3 hours of departure time) for Rs.595
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={order.chauffeurs !== "0"}
                  onChange={() => handleAddonChange('chauffeurs')}
                  className="h-4 w-4"
                />
                <label className="text-sm">
                  Chauffeurs who know your language (+₹249)
                </label>
              </div>
            </div>
          </div>

          {/* Additional Details */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Distance (km)</label>
              <input
                type="text"
                name="distance"
                value={order.distance || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Night Allowance</label>
              <input
                type="text"
                name="nightAllowence"
                value={order.nightAllowence || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Extra Hours</label>
              <input
                type="text"
                name="extraHr"
                value={order.extraHr || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Extra KM</label>
              <input
                type="text"
                name="extraKm"
                value={order.extraKm || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Waiting Charge</label>
              <input
                type="text"
                name="waitingCharge"
                value={order.waitingCharge || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Toll Charges</label>
              <select
                name="tollCharges"
                value={order.tollCharges}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              >
                <option value="Exclued">Excluded</option>
                <option value="Included">Included</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Coupon</label>
              <input
                type="text"
                name="coupon"
                value={order.coupon || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Packages</label>
              <input
                type="text"
                name="packages"
                value={order.packages || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Company Share</label>
              <input
                type="text"
                name="companyShare"
                value={order.companyShare || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Driver Share</label>
              <input
                type="text"
                name="driverShare"
                value={order.driverShare || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Payment Status</label>
              <input
                type="text"
                name="paymentStatus"
                value={order.paymentStatus || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="zeroCommisionBooking"
                checked={order.zeroCommisionBooking}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <label className="text-sm text-gray-500">Zero Commission Booking</label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="otpVerificationStatus"
                checked={order.otpVerificationStatus}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <label className="text-sm text-gray-500">OTP Verified</label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="advancePaymentConfirmation"
                checked={order.advancePaymentConfirmation}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <label className="text-sm text-gray-500">Advance Payment Confirmed</label>
            </div>
          </div>

          {/* Time Information */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Ride Start Time</label>
              <input
                type="datetime-local"
                name="rideStartTime"
                value={formatDateForInput(order.rideStartTime)}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
              {order.rideStartTime && (
                <p className="text-xs text-gray-500">Current: {formatDateForDisplay(order.rideStartTime)}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Ride End Time</label>
              <input
                type="datetime-local"
                name="rideEndTime"
                value={formatDateForInput(order.rideEndTime)}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              />
              {order.rideEndTime && (
                <p className="text-xs text-gray-500">Current: {formatDateForDisplay(order.rideEndTime)}</p>
              )}
            </div>
          </div>

          {/* Reason Information */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Cancel Reason</label>
              <textarea
                name="cancelReason"
                value={order.cancelReason || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
                rows={3}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-gray-500">Vendor Reason</label>
              <textarea
                name="vendorReason"
                value={order.vendorReason || ''}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
                rows={3}
              />
            </div>
          </div>

          {/* Save Button at Bottom */}
          <div className="mt-6 flex justify-between">
            <Button variant="destructive" onClick={handleDelete}>
              Delete Order
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="w-full md:w-auto">
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <OrderDetails id={id} />
    </div>
  );
}
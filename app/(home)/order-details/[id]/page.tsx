'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiArrowLeft } from 'react-icons/fi';

type Vendor = {
  _id: string;
  fullName: string;
  phone: string;
  email: string;
  BusinessName?: string;
};

type Order = {
  _id?: string;
  name: string;
  phone: string;
  email: string;
  pickup: string;
  drop: string;
  pickupDate: string;
  pickupTime: string;
  bookingStatus: string;
  orderType: string;
  rideOtp?: string;
  carType?: string;
  packageDetails?: string;
  ridefare: string;
  extraKmsCharge?: string;
  extraHoursCharge?: string;
  nightCharges?: string;
  amountDue?: string;
  pickupLocation?: string;
  paymentDetails?: string;
  addonServices?: string;
  distance?: string;
  duration?: string;
  dueAmount?: string;
  advancePayment?: string;
  vendor?: Vendor | string;
  acknowledgement?: string[];
  reason?: string;
  vendorReason?: string;
  luggage?: string;
  carModel?: string;
  petAllowance?: string;
  refundable?: string;
  chauffeurs?: string;
  rideStatus?: string
};

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;
 
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [vendorDetails, setVendorDetails] = useState<Vendor | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [otherReasonText, setOtherReasonText] = useState('');

  const handleCancelClick = () => {
    setIsModalOpen(true);
  };

  const cancelOrder = async (orderId: string) => {
    try {
      setCancellingOrderId(orderId);

      // Determine the final cancellation reason
      const finalCancelReason = cancelReason === 'Other'
        ? otherReasonText
        : cancelReason;

      // Validate there's a reason provided
      if (!finalCancelReason) {
        throw new Error('Please provide a cancellation reason');
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_baseURL}/api/orders/order/cancel/${orderId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            // Add authorization header if needed
            // 'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            cancelReason: finalCancelReason,
            // You can add additional cancellation details here
            cancelledAt: new Date().toISOString(),
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to cancel order');
      }

      const updatedOrder = await response.json(); // Assuming API returns updated order

      // Update local state if needed
      if (order) {
        setOrder({
          ...order,
          bookingStatus: "cancelled",
          cancelReason: finalCancelReason,
          // Include any other updated fields from the response
          ...updatedOrder,
        });
      }

      // Close modal and reset states
      setIsModalOpen(false);
      setCancelReason('');
      setOtherReasonText('');

      // Optional: Show success notification
      toast.success('Order cancelled successfully');

    } catch (err) {
      const errorMessage = err instanceof Error
        ? err.message
        : 'Failed to cancel order';

      setError(errorMessage);

      // Optional: Show error notification
      toast.error(errorMessage);

    } finally {
      setCancellingOrderId(null);
    }
  };


  const handleConfirmCancel = async () => {
    if (!order || !order._id) return;

    setCancellingOrderId(order._id);
    try {
      await cancelOrder(order._id);
      setIsModalOpen(false);
      setCancelReason('');
    } catch (error) {
      console.error('Failed to cancel order:', error);
    } finally {
      setCancellingOrderId(null);
    }
  };


  useEffect(() => {
    async function fetchOrder() {
      if (!id) return;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/orders/${id}`);
        if (!res.ok) throw new Error('Failed to fetch order');
        const data = await res.json();
        setOrder(data);

        // If order has a vendor, fetch vendor details
        if (data.vendor && typeof data.vendor === 'object') {
          setVendorDetails(data.vendor);
        } else if (data.vendor) {
          const vendorRes = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendors/${data.vendor}`);
          if (vendorRes.ok) {
            const vendorData = await vendorRes.json();
            setVendorDetails(vendorData);
          }
        }
      } catch (error) {
        console.error(error);
        setError('Failed to load order details');
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [id]);



  if (loading) return <div className="max-w-xl mx-auto p-6"><p>Loading...</p></div>;
  if (!order) return <div className="max-w-xl mx-auto p-6"><p>Order not found.</p></div>;

  const formattedPickupTime = `${order.pickupDate.split('T')[0]} AT ${order.pickupTime}`;

  return (
    <div className="max-w-xl mx-auto p-6 bg-white shadow rounded-md relative">
      <button
        onClick={() => router.back()}
        className="absolute left-6 top-6 flex items-center text-blue-600 hover:text-blue-800"
      >
        <FiArrowLeft className="mr-1" /> Back
      </button>

      <h1 className="text-2xl font-bold mb-6 text-center">Order Details</h1>

      {error && <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">{error}</div>}

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-semibold">Ride Status:</p>
            <p className={order.bookingStatus === 'cancelled' ? 'text-red-600' :
              order.bookingStatus === 'pending' ? 'text-yellow-600' : 'text-green-600'}>
              {order.bookingStatus === 'cancelled' ? 'Cancelled' :
                order.bookingStatus === 'pending' ? 'Pending' : 'Confirmed'}
            </p>
          </div>
          <div>
            <p className="font-semibold">Booking Type:</p>
            <p>{order.orderType || 'Hourly Rentals'}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-semibold">Vehicle Type:</p>
            <p>{order.carType || 'Mini | 4 Seater | AC'}</p>
          </div>
          <div>
            <p className="font-semibold">Distance:</p>
            <p>{order.distance ? `${order.distance} ` : 'N/A'}</p>


          </div>

        </div>

        <div>
          <p className="font-semibold">Pickup Time:</p>
          <p>{formattedPickupTime}</p>
        </div>

        <div className="border-t pt-4">
          <h2 className="text-lg font-semibold">Route Details</h2>
          <div className="mt-2 space-y-2">
            <p><span className="font-semibold">From:</span> {order.pickup}</p>
            <p><span className="font-semibold">To:</span> {order.drop}</p>
          </div>
        </div>

        <div className="border-t pt-4">
          <h2 className="text-lg font-semibold">Package Details:</h2>
          <p>{order.packageDetails || 'Package includes 80 Kms & 8 Hours'}</p>
          {order.duration && <p>Estimated Duration: {order.duration}</p>}
        </div>
        <div className="border-t pt-4">
          <h2 className="text-lg font-semibold">Running Status:</h2>
          <p>{order.rideStatus}</p>

        </div>
        {order.rideOtp && <div className="border-t pt-4">
          <h2 className="text-lg font-semibold">Ride OTP:</h2>
          <p>{order.rideOtp}</p>

        </div>}

        <div className="border-t pt-4">
          <h3 className="font-semibold">Fare Breakdown</h3>
          <ul className="mt-2 space-y-1">
            <li>Base Fare: ₹{order.ridefare}</li>
            {order.extraKmsCharge && <li>Extra KMS: ₹{order.extraKmsCharge}/km</li>}
            {order.extraHoursCharge && <li>Extra Hours: ₹{order.extraHoursCharge}/hr</li>}
            {order.nightCharges && <li>Night Charges: ₹{order.nightCharges} (11pm-6am)</li>}
          </ul>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <p>
            <span className="font-semibold">Amount Due:</span> ₹{order.dueAmount || '0'}
          </p>

          {order.dueAmount && Number(order.dueAmount) > 0 && (
            <Link href={`/`}>
              <span className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition cursor-pointer">
                Pay Now
              </span>
            </Link>
          )}
        </div>

        <div className="border-t pt-4">
          <h3 className="font-semibold">Add On Services</h3>
          <ul className="mt-2 space-y-1">

            {Number(order.petAllowance) > 0 && <li>Pet Allowence: ₹{order.petAllowance}</li>}
            {Number(order.luggage) > 0 && <li>Laggage Charges: ₹{order.luggage}</li>}
            {Number(order.chauffeurs) > 0 && <li>Chaffeurs: ₹{order.chauffeurs}</li>}
            {Number(order.refundable) > 0 && <li>Refundable Amount: ₹{order.refundable}</li>}
            {Number(order.carModel) > 0 && <li>New Car Model: ₹{order.carModel}</li>}
          </ul>
        </div>

        {order.reason && <div className="mt-2 flex items-center justify-between">
          <p>
            <span className="font-semibold">Cancellation Reason:</span> ₹{order.reason || '0'}
          </p>

        </div>}
        {order.vendorReason && <div className="mt-2 flex items-center justify-between">
          <p>
            <span className="font-semibold">Cancellation Reason by Vendor:</span> {order.vendorReason || '0'}
          </p>

        </div>}
        {vendorDetails && (order.rideStatus !== "completed") && (
          <div className="col-span-2 border-t pt-4">
            <h2 className="text-lg font-semibold mb-2">Vendor Details</h2>
            <p><span className="font-semibold">Name:</span> {vendorDetails.fullName}</p>
            <p><span className="font-semibold">Email:</span> {vendorDetails.email}</p>
            <p><span className="font-semibold">Phone:</span> {vendorDetails.phone}</p>
            <p className="text-green-600 text-sm mt-2">Vendor has accepted the order.</p>
          </div>
        )}

        <div className="border-t pt-4">
          <h3 className="font-semibold">Important Notes</h3>
          <p className="mt-2">{order.addonServices || 'For Pre scheduled 100% Confirmed rides, booking confirmation charges are Non- Refundable.'}</p>
        </div>
      </div>

      <div className="mt-8 flex gap-4 justify-center">
        {order.bookingStatus === 'pending' && (
          <button
            onClick={() => router.push(`/booking/${id}`)}
            className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Book Now
          </button>
        )}

        {order._id && order.bookingStatus !== 'cancelled' && order.rideStatus !== 'completed' && (
          <div>
            <button
              onClick={handleCancelClick}
              disabled={cancellingOrderId === order._id}
              className="px-6 py-3 bg-red-600 text-white rounded hover:bg-red-700 transition disabled:bg-red-400"
            >
              {cancellingOrderId === order._id ? 'Cancelling...' : 'Cancel Order'}
            </button>

            {/* Cancel Confirmation Modal */}
            {isModalOpen && (
              <div className="fixed inset-0 bg-[#e6e3da]/70 backdrop-blur-[1px] flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl border border-gray-200">
                  <h3 className="text-xl font-semibold mb-4 text-gray-800">Confirm Order Cancellation</h3>

                  <div className="mb-4">
                    <label htmlFor="cancelReason" className="block text-sm font-medium text-gray-700 mb-2">
                      Reason for cancellation
                    </label>
                    <select
                      id="cancelReason"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      required
                    >
                      <option value="">Select a reason</option>
                      <option value="Changed mind">Changed mind</option>
                      <option value="Found better price">Found better price</option>
                      <option value="Plan has been cancelled">Plan has been cancelled</option>
                      <option value="Shipping too slow">Shipping too slow</option>
                      <option value="Driver delayed">Driver delayed</option>
                      <option value="Booked by mistake">Booked by mistake</option>
                      <option value="Driver asked to cancel">Driver asked to cancel</option>
                      <option value="Changed travel plans">Changed travel plans</option>
                      <option value="Other">Other (please specify)</option>
                    </select>
                  </div>

                  {cancelReason === 'Other' && (
                    <div className="mb-4">
                      <label htmlFor="otherReason" className="block text-sm font-medium text-gray-700 mb-2">
                        Please specify
                      </label>
                      <textarea
                        id="otherReason"
                        rows={3}
                        value={otherReasonText}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-red-500 focus:border-red-500"
                        placeholder="Enter your reason..."
                        onChange={(e) => setOtherReasonText(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      onClick={() => {
                        setIsModalOpen(false);
                        setCancelReason('');
                      }}
                      className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Go Back
                    </button>
                    <button
                      onClick={handleConfirmCancel}
                      disabled={!cancelReason || cancellingOrderId === order._id}
                      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-red-300 transition-colors"
                    >
                      {cancellingOrderId === order._id ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </span>
                      ) : 'Confirm Cancellation'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
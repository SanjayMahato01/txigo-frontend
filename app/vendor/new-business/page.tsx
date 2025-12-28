"use client"

import { useEffect, useState } from 'react'
import VendorLayout from "@/components/vendor/vendorLayout"
import withVendorAuth from "@/components/vendor/withVendorAuth"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { Badge } from "@/components/ui/badge"
import toast from 'react-hot-toast'
import { CalendarIcon, ListOrdered, MailIcon, MapPinIcon } from 'lucide-react'
import { fetchLoggedInVendor } from '@/actions'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ErrorModal } from "@/components/error-modal"
import Link from 'next/link'

import axios from 'axios'
import { SuccessModal } from '@/components/successModal'

interface Order {
  _id: string
  bookingId?: string
  name: string
  phone: string
  email: string
  pickup: string
  drop?: string
  pickupDate: string
  pickupTime: string
  returnDate?: string
  ridefare: string
  advancePayment?: string
  carType: string
  bookingStatus: "pending" | "booked" | "cancelled"
  vendorId?: string
  createdAt: string
  orderType: string
  distance?: string
  packages?: string
  carModel?: string
  luggage?: string
  petAllowance?: string
  refundable?: string
  chauffeurs?: string
  advancePaymentConfirmation?: boolean
  dueAmount: string
}

 interface Vendor {
    _id: string;
    state: string;
    city?: string;
    pinCode?: string;
    vendorCod?: { lat?: number; lng?: number };
    walletBalance?: number;
    fleetAllowed: number;
    // add other properties as needed
  }
function NewBusiness() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState<number>(0);
  const [unassignedOrders, setUnassignedOrders] = useState<Order[]>([])
  const [notificationCount, setNotificationCount] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [vendorId, setVendorId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModal2Open, setIsModal2Open] = useState(false);
 
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [vendorState, setVendorState] = useState<string | null>(null);
  // Fetch logged in vendor
  const [errorModal, setErrorModal] = useState({
    isOpen: false,
    message: "",
  })
  const [successModal, setSuccessModal] = useState({
    isOpen: false,
    message: "",
  })

  const [ordersUnderFifty, setOrdersUnderFifty] = useState<Record<string, boolean>>({});
  const [vendorLocation, setVendorLocation] = useState<{
    city: string;
    state: string;
    pincode: string;
    lat: number | null;
    lng: number | null;
  }>({
    city: '',
    state: '',
    pincode: '',
    lat: null,
    lng: null
  });

  // State for showing cancellation reason input and storing its value
  const [showReasonInput, setShowReasonInput] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  useEffect(() => {
    const getVendor = async () => {
      try {
        const data = await fetchLoggedInVendor();
        if (data?.vendor) {
          setVendorId(data.vendor._id);
          setVendorState(data.vendor.state);
          setVendor(data.vendor)
        } else {
          console.warn("No vendor logged in");
        }
      } catch (error) {
        console.error('Error fetching vendor data:', error);
      }
    };

    getVendor();
  }, []);

  // Fetch vendor's assigned orders
  useEffect(() => {
    const fetchVendorOrders = async () => {
      if (!vendorId) return;

      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/fetchOrder/${vendorId}`);
        const data = await response.json();

        if (data.success) {
          const today = new Date();
          const upcomingOrders = data.data.filter((order: Order) => {
            const pickupDate = new Date(order.pickupDate);
            // Zero out the time for comparison
            pickupDate.setHours(0, 0, 0, 0);
            today.setHours(0, 0, 0, 0);

            return pickupDate >= today;
          });

          setOrders(upcomingOrders);
        }
      } catch (error) {
        console.error('Error fetching vendor orders:', error);
      }
    };

    fetchVendorOrders();
  }, [vendorId]);


  // Fetch and filter unassigned orders
  const addressCache = new Map<string, string>(); // Caches address → state

  useEffect(() => {
    if (!vendorState) return;

    const verifyAddress = async (address: string): Promise<boolean> => {
      if (!vendorState || !address) return false;

      const cachedState = addressCache.get(address);
      if (cachedState) {
        return cachedState.toLowerCase() === vendorState.toLowerCase();
      }

      try {
        const response = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`);
        if (!response.ok) throw new Error("Geocoding failed");

        const { state } = await response.json();
        if (state) {
          addressCache.set(address, state); // ✅ Cache result
          console.log(state, vendorState)
          return state.toLowerCase() === vendorState.toLowerCase();
        }

        return false;
      } catch (error) {
        console.error("Geocoding failed, falling back to local check", error);
        return address.toLowerCase().includes(vendorState.toLowerCase());
      }
    };

    const fetchUnassignedOrders = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/unassignedOrders/${vendorId}`);
        const data = await response.json();

        if (!data.success) throw new Error("Failed to fetch orders");

        const batchSize = 5;
        const filteredOrders = [];

        for (let i = 0; i < data.data.length; i += batchSize) {
          const batch = data.data.slice(i, i + batchSize);
          const results = await Promise.all(
            batch.map(async (order: Order) => {
              const isValid = await verifyAddress(order.pickup);
              return isValid ? order : null;
            })
          );
          filteredOrders.push(...results.filter(Boolean));
        }

        setUnassignedOrders(filteredOrders);
        setNotificationCount(filteredOrders.length);
      } catch (err) {
        console.error("Failed to process orders:", err);
        setUnassignedOrders([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUnassignedOrders();

    const interval = setInterval(fetchUnassignedOrders, 30000); // ✅ 30s interval instead of 10s
    return () => clearInterval(interval);
  }, [vendorState]);


  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const vendorData = await fetchLoggedInVendor();

        if (vendorData && vendorData.vendor) {
          const wallet = Number(vendorData.vendor.walletBalance) || 0;
          setBalance(wallet);
        }
      } catch (err) {
        console.error("Error loading vendor wallet:", err);
      }
    };

    fetchWallet();
  }, []);

  const acceptOrder = async (orderId: string) => {
    if (!vendorId) {
      toast.error("Vendor not identified");
      return;
    }

    try {
      const acceptedOrder = unassignedOrders.find(order => order._id === orderId);
      if (!acceptedOrder) {
        toast.error("Order not found");
        return;
      }

      // Optimistic UI update
      setUnassignedOrders(prev => prev.filter(order => order._id !== orderId));
      setOrders(prev => [...prev, { ...acceptedOrder, status: "accepted" }]);
      setNotificationCount(prev => prev - 1);

      // Accept the order
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/accept`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, vendorId }),
      });

      const data = await response.json();

      if (!data.success) {
        // Revert changes if failed
        setUnassignedOrders(prev => [...prev, acceptedOrder]);
        setOrders(prev => prev.filter(order => order._id !== orderId));
        setNotificationCount(prev => prev + 1);
        setErrorModal({
          isOpen: true,
          message: data.message || "Failed to accept order",
        });
        return;
      }

      // Commission charge (10% of ride fare)
      const rideFare = parseFloat(acceptedOrder.ridefare);
      const rewardAmount = Math.round(rideFare * 0.10);

      // Update wallet balance (backend will skip DIAMOND plans automatically)
      const updateRes = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/updateWalletBalance`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vendorId,
          amount: rewardAmount,
          orderId,
          reason: "commission charge",
          historyType: "commission"
        }),
      });

      const updateData = await updateRes.json();

      if (!updateData.success) {
        console.warn("Wallet update failed:", updateData.message);
      } else {
        console.log("Wallet updated:", updateData.data?.newBalance);
      }

      // Record earnings (optional)
      const historyRes = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/earningHistory/create`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vendorId,
          reason: "earning for taking an order",
          amount: rideFare,
          historyType: "earning",
          orderId,
        }),
      });

      const historyData = await historyRes.json();

      if (!historyData.success) {
        console.warn("Failed to create earning history:", historyData.message);
      } else {
        console.log("Earning history recorded");
      }
      setSuccessModal({
        isOpen: true,
        message: data.message || "Order Accepted",
      });
    } catch (error) {
      console.error('Error accepting order:', error);
      toast.error("Failed to accept order");
    }
  };


  const openModal = () => {
    setIsModalOpen(true)

    setNotificationCount(0)
  }

  const formatDate = (dateString: string | undefined): string => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    } catch {
      return 'Invalid Date'
    }
  }
  // 1. First fetch vendor details including location
  useEffect(() => {
    const getVendor = async () => {
      try {
        const data = await fetchLoggedInVendor();
        if (data?.vendor) {
          setVendorId(data.vendor._id);
          setVendorState(data.vendor.state);

          // Store complete vendor location including lat/lng
          setVendorLocation({
            city: data.vendor.city || '',
            state: data.vendor.state || '',
            pincode: data.vendor.pinCode || '',
            lat: data.vendor.vendorCod?.lat || null,
            lng: data.vendor.vendorCod?.lng || null
          });
        }
      } catch (error) {
        console.error('Error fetching vendor data:', error);
      }
    };
    getVendor();
  }, []);


  // 2. Calculate distances when both vendor location and orders are available
  useEffect(() => {
    if (
      !vendorLocation ||
      !vendorLocation.lat ||
      !vendorLocation.lng ||
      unassignedOrders.length === 0
    ) return;

    const calculateDistances = async () => {
      const vendorCoords = {
        lat: vendorLocation.lat as number,
        lng: vendorLocation.lng as number
      };

      console.log("Vendor coordinates (cached):", vendorCoords);

      for (const order of unassignedOrders) {
        try {
          const pickupCoords = await geocodeAddress(order.pickup);

          if (!pickupCoords?.lat || !pickupCoords?.lng) {
            console.error(`Invalid pickup coordinates for order ${order._id}:`, pickupCoords);
            setOrdersUnderFifty(prev => ({
              ...prev,
              [order._id]: false
            }));
            continue;
          }

          const distance = calculateHaversineDistance(vendorCoords, pickupCoords);

          console.log(`Order ${order._id}:`, {
            pickup: order.pickup,
            pickupCoords,
            distance,
            within50km: distance <= 50
          });

          setOrdersUnderFifty(prev => ({
            ...prev,
            [order._id]: distance <= 50
          }));
        } catch (error) {
          console.error(`Failed to process order ${order._id}:`, error);
          setOrdersUnderFifty(prev => ({
            ...prev,
            [order._id]: false
          }));
        }
      }
    };

    calculateDistances();
  }, [vendorLocation, unassignedOrders]);



  // Geocode helper function
  const geocodeAddress = async (address: string) => {
    try {
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&apiKey=${process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY}`
      );
      const data = await response.json();

      if (!data.features?.[0]?.geometry?.coordinates) {
        throw new Error('Address not found');
      }

      const [lng, lat] = data.features[0].geometry.coordinates;

      return { lat, lng };
    } catch (error) {
      console.error('Geocoding failed:', error);
      throw error;
    }
  };


  // Haversine distance calculation
  const calculateHaversineDistance = (
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number }
  ) => {
    const R = 6371; // Earth's radius in km
    const dLat = (destination.lat - origin.lat) * Math.PI / 180;
    const dLon = (destination.lng - origin.lng) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(origin.lat * Math.PI / 180) *
      Math.cos(destination.lat * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleCancelOrder = async (orderId: string) => {
    // First click: Show the input
    if (!showReasonInput) {
      setShowReasonInput(true);
      return;
    }

    // Require reason before proceeding
    if (!cancelReason.trim()) {
      setError("Please provide a reason for cancellation.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.patch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/cancel-vendor/${orderId}`, {
        vendorId,
        vendorReason: cancelReason,
      });

      if (response.data.success) {
        toast.success(response.data.message);

        setIsModal2Open(false);
        setCancelReason('');
        setShowReasonInput(false);
        setOrders(old => old.filter(item => item._id !== orderId))
        setSuccessModal({
          isOpen: true,
          message: response.data.success.message || "Success",
        });
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError(
        typeof err === 'object' && err !== null && 'response' in err && (err as any).response?.data?.message
          ? (err as any).response.data.message
          : 'Failed to cancel order. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <VendorLayout >
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">New Business</h1>

        <div className="p-4">
          <h2 className="text-xl font-semibold mb-4">My Orders</h2>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>

                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Pickup Date</TableHead>

                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order, index) => (
                  <TableRow key={index}>

                    <TableCell>{order.name}</TableCell>
                    <TableCell>{order.phone}</TableCell>
                    <TableCell>{order.pickupDate.split("T")[0]}</TableCell>

                    <TableCell>
                      <Button size="sm" onClick={() => { setSelectedOrder(order); setIsModal2Open(true); }}>
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Dialog open={isModal2Open} onOpenChange={setIsModal2Open}>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Order Details</DialogTitle>
              </DialogHeader>
              {selectedOrder && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    {/* Basic Information */}
                    <div key="name"><strong>Name:</strong> {selectedOrder?.name ?? 'N/A'}</div>
                    {(() => {
                      // Check if pickup date/time exists
                      if (selectedOrder?.pickupDate && selectedOrder?.pickupTime) {
                        const pickupDateTime = new Date(`${selectedOrder.pickupDate} ${selectedOrder.pickupTime}`);
                        const now = new Date();
                        const oneHourBeforePickup = new Date(pickupDateTime.getTime() - 60 * 60 * 1000);

                        // Show phone only if current time is within 1 hour before pickup
                        if (now >= oneHourBeforePickup && now <= pickupDateTime) {
                          return (
                            <div key="phone"><strong>Phone:</strong> {selectedOrder?.phone ?? 'N/A'}</div>
                          );
                        }
                      }
                      return null;
                    })()}
                    <div key="email"><strong>Email:</strong> {selectedOrder?.email ?? 'N/A'}</div>
                    <div key="bookingId"><strong>Booking ID:</strong> {selectedOrder?.bookingId ?? 'N/A'}</div>
                    <div key="pickupDate">
                      <strong>Pickup Date:</strong> {selectedOrder?.pickupDate && selectedOrder?.pickupTime
                        ? `${selectedOrder.pickupDate.split("T")[0]} at ${selectedOrder.pickupTime}`
                        : 'N/A'}
                    </div>
                    <div key="returnDate"><strong>Return Date:</strong> {selectedOrder?.returnDate ?? 'N/A'}</div>
                    <div key="pickup"><strong>Pickup:</strong> {selectedOrder?.pickup ?? 'N/A'}</div>
                    <div key="drop"><strong>Drop:</strong> {selectedOrder?.drop ?? 'N/A'}</div>
                    <div key="fare"><strong>Fare:</strong> ₹{selectedOrder?.ridefare ?? 0}</div>
                    <div key="advance"><strong>Advance:</strong> ₹{selectedOrder?.advancePayment ?? 0}</div>
                    <div key="due"><strong>Due Amount:</strong> ₹{selectedOrder?.dueAmount ?? 0}</div>
                    <div key="carType"><strong>Car Type:</strong> {selectedOrder?.carType ?? 'N/A'}</div>
                    <div key="orderType"><strong>Order Type:</strong> {selectedOrder?.orderType ?? 'N/A'}</div>
                    <div key="status"><strong>Status:</strong> {selectedOrder?.bookingStatus ?? 'N/A'}</div>
                    <div key="distance"><strong>Distance:</strong> {selectedOrder?.distance ?? 'N/A'}</div>
                    <div key="packages"><strong>Packages:</strong> {selectedOrder?.packages ?? 'N/A'}</div>
                    {Number(selectedOrder?.luggage) > 0 && (
                      <div key="luggage"><strong>Luggage:</strong> {selectedOrder?.luggage || 0}</div>
                    )}
                    {Number(selectedOrder?.advancePayment) > 0 && (
                      <div key="advanceConfirmation">
                        <strong>Advance Payment Confirmed:</strong> {selectedOrder?.advancePaymentConfirmation ? 'Yes' : 'No'}
                      </div>
                    )}

                    {/* Additional Services Section */}
                    {(selectedOrder?.carModel && selectedOrder.carModel !== '0' ||
                      Number(selectedOrder?.petAllowance) > 0 ||
                      Number(selectedOrder?.refundable) > 0 ||
                      Number(selectedOrder?.chauffeurs) > 0) && (
                        <div className="col-span-full mt-4">
                          <h4 className="font-bold border-b pb-1 mb-2">Additional Services</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {selectedOrder?.carModel && selectedOrder.carModel !== '0' && (
                              <div key="carModel"><strong>Car Model:</strong> {selectedOrder.carModel}</div>
                            )}
                            {Number(selectedOrder?.petAllowance) > 0 && (
                              <div key="petAllowance"><strong>Pet Allowance:</strong> {selectedOrder.petAllowance}</div>
                            )}
                            {Number(selectedOrder?.refundable) > 0 && (
                              <div key="refundable"><strong>Refundable:</strong> {selectedOrder.refundable}</div>
                            )}
                            {Number(selectedOrder?.chauffeurs) > 0 && (
                              <div key="chauffeurs"><strong>Chauffeurs:</strong> {selectedOrder.chauffeurs}</div>
                            )}
                          </div>
                        </div>
                      )}
                  </div>

                  <div className="mt-6 space-y-4">
                    {showReasonInput && (
                      <div>
                        <label htmlFor="vendorReason" className="block text-sm font-medium text-gray-700">
                          Cancellation Reason
                        </label>
                        <textarea
                          id="vendorReason"
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm"
                          rows={3}
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="Enter reason for cancellation"
                        />
                      </div>
                    )}

                    <div className="flex justify-end space-x-4">
                      <Button
                        variant="destructive"
                        onClick={() => handleCancelOrder(selectedOrder._id)}
                        className="px-4 py-2"
                        disabled={loading}
                      >
                        {loading ? 'Cancelling...' : showReasonInput ? 'Confirm Cancel' : 'Cancel'}
                      </Button>
                    </div>

                    {error && <p className="text-red-500 mt-2">{error}</p>}
                  </div>

                </>
              )}
            </DialogContent>
          </Dialog>
        </div>

        <div className="fixed bottom-6 right-6">
          <Button
            variant="outline"
            className="relative"
            onClick={openModal}
          >
            New Orders
            {notificationCount > 0 && (
              <Badge className="absolute -top-2 -right-2 rounded-full w-6 h-6 flex items-center justify-center">
                {notificationCount}
              </Badge>
            )}
          </Button>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="w-[95vw] max-w-5xl h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">Unassigned Orders</DialogTitle>
            </DialogHeader>

            {isLoading ? (
              <div className="text-center py-8 text-sm text-gray-500">Loading orders...</div>
            ) : !unassignedOrders?.length ? (
              <div className="text-center py-8 text-sm text-gray-500">No unassigned orders available</div>
            ) : (
              <div className="space-y-3">
                {unassignedOrders.map((order) => (
                  <div
                    key={order._id}
                    className="border rounded-lg p-4 bg-white hover:shadow-sm transition-all w-full"
                  >
                    {/* Header Section */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium text-blue-700">
                          <div className="text-xs text-gray-600 flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3" />
                            <span className="font-medium">Pickup date :</span>
                            <span>
                              {formatDate(order.pickupDate)}
                              {order.pickupTime && ` • ${order.pickupTime}`}
                            </span>
                          </div>
                        </h3>
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                          {order.orderType || 'N/A'}
                        </span>
                      </div>

                    </div>
                    {/* Location Info - Line by line */}
                    <div className="space-y-2 text-xs">
                      <div className="flex items-start gap-2">
                        <MapPinIcon className="h-3 w-3 text-gray-500 mt-0.5" />
                        <div>
                          <span className="font-medium">Pickup :</span>
                          <span className="ml-1 whitespace-normal">{order.pickup}</span>
                        </div>

                      </div>

                      {order.drop && (
                        <div className="flex items-start gap-2">
                          <MapPinIcon className="h-3 w-3 text-gray-500 mt-0.5" />
                          <div>
                            <span className="font-medium">Drop :</span>
                            <span className="ml-1 whitespace-normal">{order.drop}</span>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <ListOrdered className="h-3 w-3 text-gray-500" />
                        <span className="font-medium">Order-Type :</span>
                        <span> {order.orderType || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs ">
                      <div className="flex items-center gap-2">
                        <ListOrdered className="h-3 w-3 text-gray-500" />
                        <span className="font-medium">Fare : </span>
                        <span> ₹ {order.ridefare || 'N/A'}</span>
                      </div>

                    </div>
                    {/* Action Button */}
                    {order.bookingStatus === 'booked' && (
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-end">
                          <Button
                            disabled={balance < 0 || orders.length >= (vendor?.fleetAllowed ?? 0) || !ordersUnderFifty[order._id]}
                            onClick={() => acceptOrder(order._id)}
                            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Accept Order
                          </Button>
                        </div>

                        {orders.length >= (vendor?.fleetAllowed ?? 0) &&  (
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 p-3 bg-red-50 rounded-md">
                            <span className="text-red-800 text-sm font-medium">
                               You have out of your order limit Please Recharge.
                            </span>
                            <Button className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded-md">
                              <Link href="pricing-fleet">
                                Recharge Now
                              </Link>

                            </Button>
                          </div>
                        )}
                        {balance < 0 && (
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 p-3 bg-red-50 rounded-md">
                            <span className="text-red-800 text-sm font-medium">
                              Your wallet balance is not sufficient to take this order!
                            </span>
                            <Button className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded-md">
                              <Link href="pricing-fleet">
                                Recharge Now
                              </Link>

                            </Button>
                          </div>
                        )}

                        {!ordersUnderFifty[order._id] && (
                          <div className="p-2 bg-yellow-50 rounded-md">
                            <span className="text-yellow-800 text-sm font-medium">
                              You are out of the delivery range for this order
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>

      </div>
      <ErrorModal
        message={errorModal.message}
        isOpen={errorModal.isOpen}
        onClose={() => setErrorModal(prev => ({ ...prev, isOpen: false }))}
      />
      <SuccessModal
        message={successModal.message}
        isOpen={successModal.isOpen}
        onClose={() => setSuccessModal(prev => ({ ...prev, isOpen: false }))}
      />
    </VendorLayout>
  )
}

export default withVendorAuth(NewBusiness)
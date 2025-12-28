"use client"

import VendorLayout from '@/components/vendor/vendorLayout';
import withVendorAuth from '@/components/vendor/withVendorAuth';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useEffect, useState } from 'react';
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { fetchLoggedInVendor } from '@/actions';
import AssignDriverModal from '@/components/vendor/SelectDriver';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/input';

type Order = {
    _id: string;
    orderType: string;
    name: string;
    phone: string;
    pickup: string;
    pickupDate: string;
    pickupTime: string;
    carType: string;
    ridefare: number;
    bookingStatus: string;
    email?: string;
    pinCode?: string;
    drop?: string;
    returnDate?: string;
    bookingId?: string;
    carModel?: string;
    advancePayment?: number;
    dueAmount?: number;
    advancePaymentConfirmation?: boolean;
    distance?: string;
    nightAllowence?: string;
    extraHr?: string;
    extraKm?: string;
    luggage?: string;
    petAllowance?: string;
    chauffeurs?: string
    refundable?: string
    driver?: any
    // Add any other fields as needed
};
interface Booking {
    _id: string;
    name: string;
    phone: string;
    email: string;
    pickup: string;
    drop?: string;
    pickupDate: string;
    pickupTime: string;
    returnDate?: string;
    ridefare: string;
    orderType: string;
    carType: string;
    driver?: any;
    rideOtp?: string;
    rideStatus?: String
    // Add other fields from your schema as needed
}
const AssignDrivers = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [vendorId, setVendorId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);

    const [editModalOpen, setEditModalOpen] = useState(false);

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [otpInput, setOtpInput] = useState('');
    const [verificationStatus, setVerificationStatus] = useState("");

    const handleVerifyOtp = async (orderId: string) => {
        try {
            if (!otpInput || otpInput.length !== 4) {
                setVerificationStatus('error');
                return;
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/verifyRideOTP`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    orderId,
                    otp: otpInput
                }),
            });

            const data = await response.json();

            if (data.success) {
                setVerificationStatus('success');
                // Optionally update local state or refetch order data
                // You might want to update the rideStatus in your local state here
            } else {
                setVerificationStatus('error');
            }
        } catch (error) {
            console.error('Error verifying OTP:', error);
            setVerificationStatus('error');
        }
    };

    useEffect(() => {
        const fetchUpcomingBookings = async () => {
            try {
                setLoading(true);
                const currentDate = new Date().toISOString().split('T')[0];

                const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/active-orders/${vendorId}`);
                const data = await response.json();
            
                if (data.success) {
                    const upcomingBookings = data.data.filter((booking: Booking) =>
                        booking.driver &&
                        booking.pickupDate >= currentDate
                    );
                    setBookings(upcomingBookings);
                }
            } catch (error) {
                console.error('Error fetching bookings:', error);
            } finally {
                setLoading(false);
            }
        };

        if (vendorId) {
            fetchUpcomingBookings();
        }
    }, [vendorId]);

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

    const formatCurrency = (amount: string) => {
        return `₹${parseFloat(amount).toFixed(2)}`;
    };
    const handleAssignClick = (orderId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentOrderId(orderId);
        setAssignModalOpen(true);
    };
    const handleAssignDriver = async (driverId: string, orderId: string,fleetId:string) => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/assignOrder/${driverId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    orderId,
                    fleetId
                }),
            });

            if (!response.ok) {
                const errorData = await response.text();
                try {
                    const jsonError = JSON.parse(errorData);
                    throw new Error(jsonError.message || "Failed to assign driver");
                } catch {
                    throw new Error(errorData || "Failed to assign driver");
                }
            }

            // STEP 1: capture the filtered order BEFORE calling setOrders
            let filteredOrder: Order | undefined;

            setOrders(prevOrders => {
                filteredOrder = prevOrders.find(order => order._id === orderId);
                return prevOrders.filter(order => order._id !== orderId);
            });

            // STEP 2: safely update bookings AFTER state updated
            if (filteredOrder) {
                const bookingToAdd: Booking = {
                    _id: filteredOrder._id,
                    name: filteredOrder.name,
                    phone: filteredOrder.phone,
                    email: filteredOrder.email ?? "",
                    pickup: filteredOrder.pickup,
                    drop: filteredOrder.drop,
                    pickupDate: filteredOrder.pickupDate,
                    pickupTime: filteredOrder.pickupTime,
                    returnDate: filteredOrder.returnDate,
                    ridefare: String(filteredOrder.ridefare),
                    orderType: filteredOrder.orderType,
                    carType: filteredOrder.carType,
                    driver: filteredOrder.driver
                };

                setBookings(prevBookings => [...prevBookings, bookingToAdd]);
            }

            toast.success("Order Assigned to driver.");
        } catch (err) {
            console.error("Error assigning driver:", err);
            throw err;
        }
    };


    useEffect(() => {
        const fetchVendorAndOrders = async () => {
            try {
                setLoading(true);

                // First fetch the vendor ID
                const vendorData = await fetchLoggedInVendor();

                if (!vendorData.vendor || !vendorData.vendor._id) {
                    throw new Error('Vendor not found or not logged in');
                }
                setVendorId(vendorData.vendor._id);

                // Then fetch the orders for this vendor via API route
                const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/vendor-orders/${vendorData.vendor._id}`, {
                    credentials: 'include'
                });


                if (!res.ok) throw new Error('Failed to fetch orders');

                const ordersResponse = await res.json();
                setOrders(ordersResponse.data);

            } catch (err) {
                console.error('Error:', err);
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError('An unknown error occurred');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchVendorAndOrders();
    }, []);

    const handleRowClick = (order: Order) => {
        setSelectedOrder(order);
        setIsModalOpen(true);
    };

    return (
        <VendorLayout>
            <div className="w-[70vw] space-y-8 px-4 py-6 ">
                {/* Table 1: Assign Driver Details */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex justify-between items-center">
                            ACTIVE ORDERS
                            <span className="text-sm text-muted-foreground">
                                Booking Count : {orders.length}
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Booking Type</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>Pickup</TableHead>
                                    <TableHead>Pickup Date/Time</TableHead>
                                    <TableHead>Car Type</TableHead>
                                    <TableHead>Fare</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders.map((order, index) => (
                                    <TableRow
                                        key={index}
                                        className="cursor-pointer hover:bg-gray-50"
                                        onClick={() => handleRowClick(order)}
                                    >
                                        <TableCell>{order.orderType}</TableCell>
                                        <TableCell>{order.name}</TableCell>
                                        <TableCell>{order.phone}</TableCell>
                                        <TableCell className="max-w-[200px] truncate">
                                            {order.pickup}
                                        </TableCell>
                                        <TableCell>
                                            {order.pickupDate.split("T")[0]} {order.pickupTime}
                                        </TableCell>
                                        <TableCell>{order.carType}</TableCell>
                                        <TableCell>₹{order.ridefare}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-xs ${order.bookingStatus === 'booked'
                                                ? 'bg-green-100 text-green-800'
                                                : order.bookingStatus === 'pending'
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-red-100 text-red-800'
                                                }`}>
                                                {order.bookingStatus}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={(e) => handleAssignClick(order._id, e)}
                                            >
                                                Assign Driver
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Order Details Modal */}
                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Order Details</DialogTitle>
                        </DialogHeader>

                        {selectedOrder && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="font-medium text-gray-500">Customer Details</h3>
                                        <div className="mt-2 space-y-1">
                                            <p><strong>Name:</strong> {selectedOrder.name}</p>
                                            <p><strong>Phone:</strong> {selectedOrder.phone}</p>
                                            <p><strong>Email:</strong> {selectedOrder.email}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-gray-500">Pickup Details</h3>
                                        <div className="mt-2 space-y-1">
                                            <p><strong>Address:</strong> {selectedOrder.pickup}</p>
                                            <p><strong>Date/Time:</strong> {selectedOrder.pickupDate.split("T")[0]} at {selectedOrder.pickupTime}</p>
                                            <p><strong>Pin Code:</strong> {selectedOrder.pinCode || 'N/A'}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-gray-500">Drop Details</h3>
                                        <div className="mt-2 space-y-1">
                                            <p><strong>Address:</strong> {selectedOrder.drop || 'N/A'}</p>
                                            {selectedOrder.returnDate && (
                                                <p><strong>Return Date:</strong> {selectedOrder.returnDate}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="font-medium text-gray-500">Booking Information</h3>
                                        <div className="mt-2 space-y-1">
                                            <p><strong>Booking ID:</strong> {selectedOrder.bookingId || 'N/A'}</p>
                                            <p><strong>Type:</strong> {selectedOrder.orderType}</p>
                                            <p><strong>Status:</strong>
                                                <span className={`ml-2 px-2 py-1 rounded-full text-xs ${selectedOrder.bookingStatus === 'booked'
                                                    ? 'bg-green-100 text-green-800'
                                                    : selectedOrder.bookingStatus === 'pending'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {selectedOrder.bookingStatus}
                                                </span>
                                            </p>
                                            <p><strong>Car Type:</strong> {selectedOrder.carType}</p>
                                            {Number(selectedOrder.carModel) > 0 && (
                                                <p><strong> New Car Model Charge:</strong> {selectedOrder.carModel}</p>
                                            )}
                                            {Number(selectedOrder.luggage) > 0 && <p><strong>Luggage Charge:</strong> {selectedOrder.luggage}</p>}
                                            {Number(selectedOrder.petAllowance) > 0 && <p><strong>Pet Allowence:</strong> {selectedOrder.petAllowance}</p>}
                                            {Number(selectedOrder.refundable) > 0 && <p><strong>Refundable Charge:</strong> {selectedOrder.refundable}</p>}
                                            {Number(selectedOrder.chauffeurs) > 0 && <p><strong>Chauffeurs Charge:</strong> {selectedOrder.chauffeurs}</p>}

                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-gray-500">Payment Details</h3>
                                        <div className="mt-2 space-y-1">
                                            <p><strong>Total Fare:</strong> ₹{selectedOrder.ridefare}</p>
                                            {Number(selectedOrder.advancePayment) > 0 && <p><strong>Advance Payment:</strong> ₹{selectedOrder.advancePayment}</p>}
                                            {Number(selectedOrder.dueAmount) > 0 && <p><strong>Due Amount:</strong> ₹{selectedOrder.dueAmount || '0'}</p>}
                                            <p><strong>Advance Confirmed:</strong>
                                                {selectedOrder.advancePaymentConfirmation ? 'Yes' : 'No'}
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="font-medium text-gray-500">Additional Information</h3>
                                        <div className="mt-2 space-y-1">
                                            {selectedOrder.distance && (
                                                <p><strong>Distance:</strong> {selectedOrder.distance} km</p>
                                            )}

                                            {selectedOrder.nightAllowence && (
                                                <p><strong>Night Allowance:</strong> ₹{selectedOrder.nightAllowence}</p>
                                            )}

                                            {selectedOrder.extraHr && (
                                                <p><strong>Extra Hours:</strong> {selectedOrder.extraHr} hrs</p>
                                            )}

                                            {selectedOrder.extraKm && (
                                                <p><strong>Extra KM:</strong> {selectedOrder.extraKm} km</p>
                                            )}

                                            {Number(selectedOrder.luggage) > 0 && (
                                                <p><strong>Luggage:</strong> {selectedOrder.luggage} pieces</p>
                                            )}

                                            {selectedOrder.petAllowance !== "No" && selectedOrder.petAllowance !== "0" && (
                                                <p><strong>Pet Allowance:</strong> {selectedOrder.petAllowance === "Yes" ? "Yes" : `₹${selectedOrder.petAllowance}`}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
                {/* Assign Driver Model */}
                <AssignDriverModal
                    open={assignModalOpen}
                    onOpenChange={setAssignModalOpen}
                    onAssign={({ driverId, orderId, fleetId }) => handleAssignDriver(driverId, orderId, fleetId ?? "")}
                    orderId={currentOrderId ?? undefined}
                    vendorId={vendorId ?? ""}
                />

                {/* Table 2: Upcoming Bookings - Driver Already Allocated */}
                <div className="space-y-4  md:p-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex justify-between items-center">
                                UPCOMING BOOKINGS - DRIVER ALREADY ALLOCATED
                                <span className="text-sm text-muted-foreground">
                                    Booking Count: {bookings.length}
                                </span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Booking ID</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Car Type</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Pickup Date</TableHead>
                                        <TableHead>Pickup Address</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Driver</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {bookings.length > 0 ? (
                                        bookings.map((booking) => (
                                            <TableRow key={booking._id}>
                                                <TableCell>{booking._id.slice(-6).toUpperCase()}</TableCell>
                                                <TableCell>{booking.orderType}</TableCell>
                                                <TableCell>{booking.carType}</TableCell>
                                                <TableCell>{formatCurrency(booking.ridefare)}</TableCell>
                                                <TableCell>
                                                    {formatDate(booking.pickupDate)} {booking.pickupTime}
                                                </TableCell>
                                                <TableCell className="max-w-xs truncate">{booking.pickup}</TableCell>
                                                <TableCell>
                                                    {booking.name}<br />
                                                    <span className="text-muted-foreground">{booking.phone}</span>
                                                </TableCell>
                                                <TableCell>
                                                    {booking.driver?.driverName || 'N/A'}<br />

                                                </TableCell>
                                                <TableCell>
                                                    <Dialog>
                                                        <DialogTrigger asChild>
                                                            {/* This button now triggers the dialog */}
                                                            <Button variant="outline" size="sm">View</Button>
                                                        </DialogTrigger>
                                                        <Button variant="destructive" size="sm" onClick={() => setEditModalOpen(true)} >Edit</Button>
                                                        <AssignDriverModal
                                                            open={editModalOpen}
                                                            onOpenChange={setEditModalOpen}
                                                            onAssign={({ driverId, orderId, fleetId }) => handleAssignDriver(driverId, orderId, fleetId ?? "")}
                                                            orderId={booking._id}
                                                            vendorId={vendorId ?? ""}
                                                        />
                                                        <DialogContent className="sm:max-w-[625px]">
                                                            <DialogHeader>
                                                                <DialogTitle>Booking Details: {booking._id.slice(-6).toUpperCase()}</DialogTitle>
                                                            </DialogHeader>
                                                            {/* The content for the dialog is now self-contained */}
                                                            <div className="space-y-4 py-4">
                                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                    <div>
                                                                        <h3 className="font-semibold mb-2">Customer Information</h3>
                                                                        <p><span className="text-muted-foreground">Name:</span> {booking.name}</p>
                                                                        <p><span className="text-muted-foreground">Phone:</span> {booking.phone}</p>
                                                                        <p><span className="text-muted-foreground">Email:</span> {booking.email}</p>
                                                                    </div>
                                                                    <div>
                                                                        <h3 className="font-semibold mb-2">Driver Information</h3>
                                                                        {booking.driver ? (
                                                                            <>
                                                                                <p><span className="text-muted-foreground">Name:</span> {booking.driver.driverName}</p>
                                                                                <p><span className="text-muted-foreground">Phone:</span> {booking.driver.driverMobileNo}</p>
                                                                                <p><span className="text-muted-foreground">Address:</span> {booking.driver.driverAddress}</p>
                                                                            </>
                                                                        ) : (
                                                                            <p className="text-muted-foreground">No driver assigned.</p>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                <div className="border-t pt-4">
                                                                    <h3 className="font-semibold mb-2">Trip Information</h3>
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                        <div>
                                                                            <p><span className="text-muted-foreground">Type:</span> {booking.orderType}</p>
                                                                            <p><span className="text-muted-foreground">Car Type:</span> {booking.carType}</p>
                                                                            <p><span className="text-muted-foreground">Fare:</span> {formatCurrency(booking.ridefare)}</p>
                                                                        </div>
                                                                        <div>
                                                                            <h4 className="font-medium text-muted-foreground">Pickup</h4>
                                                                            <p>{formatDate(booking.pickupDate)} at {booking.pickupTime}</p>
                                                                            <p>{booking.pickup}</p>
                                                                        </div>
                                                                        <div>
                                                                            <h4 className="font-medium text-muted-foreground">Drop-off</h4>
                                                                            <p>{booking.drop || 'N/A'}</p>
                                                                            {booking.returnDate && <p>Return Date: {formatDate(booking.returnDate)}</p>}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {/* OTP Verification Section */}
                                                            {booking.rideStatus === "not-started" ? <div className="border-t pt-4">
                                                                <h3 className="font-semibold mb-2">Ride Verification</h3>
                                                                <div className="flex items-center gap-2">
                                                                    <Input
                                                                        type="text"
                                                                        placeholder="Enter 4-digit OTP"
                                                                        maxLength={4}
                                                                        value={otpInput}
                                                                        onChange={(e) => setOtpInput(e.target.value)}
                                                                        className="w-32"
                                                                    />
                                                                    <Button
                                                                        onClick={() => handleVerifyOtp(booking._id)}
                                                                        disabled={!otpInput || otpInput.length !== 4}
                                                                    >
                                                                        Verify OTP
                                                                    </Button>
                                                                </div>
                                                                {verificationStatus && (
                                                                    <p className={`mt-2 text-sm ${verificationStatus === 'success'
                                                                        ? 'text-green-600'
                                                                        : 'text-red-600'
                                                                        }`}>
                                                                        {verificationStatus === 'success'
                                                                            ? 'OTP verified successfully!'
                                                                            : 'Invalid OTP. Please try again.'}
                                                                    </p>
                                                                )}
                                                            </div> : <p>OTP Verified</p>}


                                                            <DialogFooter>
                                                                <DialogClose asChild>
                                                                    <Button variant="outline">Close</Button>
                                                                </DialogClose>
                                                            </DialogFooter>
                                                        </DialogContent>
                                                    </Dialog>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                                                No upcoming bookings with a driver allocated.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>

            </div>
        </VendorLayout >
    )
}

export default withVendorAuth(AssignDrivers);

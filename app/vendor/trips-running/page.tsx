"use client"

import { useEffect, useState } from 'react'
import VendorLayout from "@/components/vendor/vendorLayout";
import withVendorAuth from "@/components/vendor/withVendorAuth";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import toast from 'react-hot-toast'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Driver {
  _id: string;
  driverName: string;
  driverMobileNo: string;
  drivingLicenseNumber?: string;
}

interface Trip {
  _id: string;
  name: string;
  phone: string;
  email: string;
  pickup: string;
  drop?: string;
  pinCode?: string;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  ridefare: string;
  advancePayment: string;
  orderType: string;
  distance?: string;
  bookingStatus: "pending" | "booked" | "cancelled";
  nightAllowence?: string;
  extraHr?: string;
  extraKm?: string;
  waitingCharge?: string;
  bookingId: string;
  carType: string;
  packages?: string;
  dueAmount?: string;
  advancePaymentConfirmation: boolean;
  luggage: string;
  carModel: string;
  petAllowance: string;
  refundable: string;
  chauffeurs: string;
  vendor: string;
  driver?: Driver;
  cancelReason?: string;
  vendorReason?: string;
  rideOtp?: string;
  rideStatus: "not-started" | "running" | "completed";
  createdAt: string;
  updatedAt: string;
  verifyOtpTime : string
}

// Helper function to check if a value should be displayed
const shouldDisplay = (value: any): boolean => {
  if (value === undefined || value === null) return false
  if (typeof value === 'string' && value.trim() === '') return false
  if (value === '0' || value === 0) return false
  return true
}

// Function to format Date.now() as "1 Jan 2025"
const formatDate = (dateStr: string | Date): string => {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  const day = date.getDate().toString().padStart(2, '0');
  const month = date.toLocaleString('en-US', { month: 'short' });
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};



const TripsRunning = () => {
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [vendorId, setVendorId] = useState("")
  const [singleTrip, setSingleTrip] = useState<Trip | null>(null)


  useEffect(() => {
    const fetchRunningTrips = async () => {
      let loadingToast: string | undefined;

      try {
        // Only show toast loading if there's no skeleton loader in UI
        // Or vice versa - choose one approach
        if (!loading) {
          loadingToast = toast.loading('Fetching running trips...');
        }

        const vendorResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getLoggedInVendor`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!vendorResponse.ok) {
          throw new Error('Failed to fetch vendor data');
        }

        const vendorData = await vendorResponse.json();
        const vendorId = vendorData.vendor._id;
        setVendorId(vendorId)

        const tripsResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/getRunningTrips?vendorId=${vendorId}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!tripsResponse.ok) {
          throw new Error('Failed to fetch running trips');
        }

        const tripsData = await tripsResponse.json();
        setTrips(tripsData.data);

        if (loadingToast) {
          toast.success('Running trips loaded successfully', { id: loadingToast });
        }
      } catch (error) {
        console.error('Error:', error);
        if (loadingToast) {
          toast.error('Failed to load running trips', { id: loadingToast });
        } else {
          toast.error('Failed to load running trips');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRunningTrips();
  }, []);

  const handleCompleteTrip = async (tripId: string) => {
    const promise = fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/completeOrder/${tripId}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    })
      .then(async (response) => {
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to complete trip');
        }

        // ✅ Get completed trip data
        const mainTrip = trips.find(item => item._id === tripId);
        setSingleTrip(mainTrip || null);
        setTrips(prevTrips => prevTrips.filter(trip => trip._id !== tripId));
        const endTime = new Date().toLocaleTimeString('en-IN', {
          hour12: false,      
          hour: '2-digit',     
          minute: '2-digit',  
        });
        // ✅ After completion, call second API to save TripExecuted
        if (mainTrip) {
          await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/tripExecuted/create`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              bookingId: mainTrip.bookingId,
              amount: mainTrip.ridefare,
              carType: mainTrip.carType,
              startDate: formatDate(mainTrip.pickupDate),  // formatted pickupDate
              endDate: formatDate(new Date()),  // formatted today's date
              status: "billed",
              cashCollected: mainTrip.ridefare,
              vendorCost: "0",
              finalAmount: mainTrip.ridefare,
              driver: mainTrip.driver?._id,
              vendor: mainTrip.vendor,
              startTime: mainTrip.pickupTime,
              endTime: endTime
            })

          });
        }

        return response.json();
      });

    toast.promise(promise, {
      loading: 'Completing trip...',
      success: 'Trip marked as completed',
      error: (err: any) => err.message || 'Failed to complete trip',
    });
  }



  const openTripDetails = (trip: Trip) => {
    setSelectedTrip(trip)
    setIsDialogOpen(true)
  }

  return (
    <VendorLayout>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Currently Running Trips</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : trips.length === 0 ? (
            <p className="text-center py-8 text-gray-500">No trips currently running</p>
          ) : (
            <Table>
              <TableCaption>A list of your currently running trips.</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Trip Type</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Pickup</TableHead>
                  <TableHead>Pickup Time</TableHead>
                  <TableHead>Car Type</TableHead>
                  <TableHead>Fare</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trips.map((trip) => (
                  <TableRow
                    key={trip._id}
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => openTripDetails(trip)}
                  >
                    <TableCell className="font-medium">{trip.orderType}</TableCell>
                    <TableCell>{trip.name}</TableCell>
                    <TableCell>{trip.pickup}</TableCell>
                    <TableCell>
                      {trip.pickupDate.split("T")[0]} at {trip.pickupTime}
                    </TableCell>
                    <TableCell>{trip.carType}</TableCell>
                    <TableCell>₹{trip.ridefare}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${trip.rideStatus === 'running' ? 'bg-blue-100 text-blue-800' :
                        trip.rideStatus === 'completed' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                        {trip.rideStatus}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="default"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCompleteTrip(trip._id)
                        }}
                        disabled={trip.rideStatus === 'completed'}
                      >
                        Complete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Trip Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Trip Details</DialogTitle>
          </DialogHeader>

          {selectedTrip && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold">Customer Details</h3>
                  <p>Name: {selectedTrip.name}</p>
                  <p>Phone: {selectedTrip.phone}</p>
                  {shouldDisplay(selectedTrip.email) && <p>Email: {selectedTrip.email}</p>}
                </div>

                <div>
                  <h3 className="font-semibold">Trip Details</h3>
                  <p>Trip Type: {selectedTrip.orderType}</p>
                  <p>Pickup: {selectedTrip.pickup}</p>
                  {selectedTrip.verifyOtpTime && <p>OTP Verification Time: {selectedTrip.verifyOtpTime}</p>}

                  {shouldDisplay(selectedTrip.drop) && <p>Drop: {selectedTrip.drop}</p>}
                  <p>Date: {selectedTrip.pickupDate.split("T")[0]} at {selectedTrip.pickupTime}</p>
                  <p>Car Type: {selectedTrip.carType}</p>
                  <p>Fare: ₹{selectedTrip.ridefare}</p>
                </div>
              </div>

              {selectedTrip.driver && (
                <div className="border-t pt-4">
                  <h3 className="font-semibold">Driver Details</h3>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <p>Name: {selectedTrip.driver.driverName}</p>
                      <p>Phone: {selectedTrip.driver.driverMobileNo}</p>
                  
                      {shouldDisplay(selectedTrip.driver.drivingLicenseNumber) &&
                        <p>License: {selectedTrip.driver.drivingLicenseNumber}</p>}
                    </div>

                  </div>
                </div>
              )}

              <div className="border-t pt-4">
                <h3 className="font-semibold">Additional Information</h3>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  <div>
                    {shouldDisplay(selectedTrip.distance) &&
                      <p>Distance: {selectedTrip.distance}</p>}
                    {shouldDisplay(selectedTrip.luggage) &&
                      <p>Luggage: {selectedTrip.luggage}</p>}
                  </div>
                  <div>
                    {shouldDisplay(selectedTrip.nightAllowence) &&
                      <p>Night Allowance: {selectedTrip.nightAllowence}</p>}
                    {shouldDisplay(selectedTrip.extraHr) &&
                      <p>Extra Hours: {selectedTrip.extraHr}</p>}
                  </div>
                  <div>
                    {shouldDisplay(selectedTrip.petAllowance) &&
                      <p>Pet Allowance: {selectedTrip.petAllowance}</p>}
                    {shouldDisplay(selectedTrip.chauffeurs) &&
                      <p>Chauffeurs: {selectedTrip.chauffeurs}</p>}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  onClick={() => setIsDialogOpen(false)}
                  variant="outline"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </VendorLayout>
  )
}

export default withVendorAuth(TripsRunning)
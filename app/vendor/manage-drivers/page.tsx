
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import VendorLayout from "@/components/vendor/vendorLayout";
import { DriverFormModal } from "@/components/vendor/DriverFormModel";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { DriverBookingHistoryModal } from "@/components/vendor/DriverBookingHistory";
import { DriverDeleteRequestModal } from "@/components/vendor/DrivverDeleteRequest";

interface Driver {
  _id: string;
  driverName: string;
  driverMobileNo: string;
  drivingLicenseNumber: string;
  drivingLicenseValidity: string;
  status: string;
  nps: string;
  currentBooking: string;
  driverVendor: string;
}
interface Vendor {
  _id: string;
  fleetAllowed: string;
  plan?: {
    planId?: {
      name?: string;
    };
  };
  // add other vendor properties as needed
}

export default function DriverList() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [vendorId, setVendorId] = useState<string | null>(null);

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const router = useRouter();

  const fetchLoggedInVendor = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getLoggedInVendor`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Not authenticated');
      }

      const data = await response.json();
      setVendor(data.vendor)
      return data.vendor._id;
    } catch (error) {
      console.error('Failed to fetch logged-in vendor:', error);
      return null;
    }
  };

  const fetchDriversByVendor = async (vendorId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/driverVendors/${vendorId}`);
      const data = await response.json();
      if (data.success) {
        setDrivers(data.data);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Failed to fetch drivers");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };


  const fetchDriverDetails = async (driverId: string) => {
    try {
      const response = await fetch(`/api/drivers/${driverId}`);
      const data = await response.json();
      if (data.success) {
        return data.data;
      } else {
        toast.error(data.message);
        return null;
      }
    } catch (error) {
      toast.error("Failed to fetch driver details");
      console.error(error);
      return null;
    }
  };

  const handleViewBookingHistory = (driverId: string) => {
    router.push(`/vendor/drivers/${driverId}/bookings`);
  };

  useEffect(() => {
    const initialize = async () => {
      const vendorId = await fetchLoggedInVendor();
      if (vendorId) {
        setVendorId(vendorId);
        await fetchDriversByVendor(vendorId);
      } else {
        toast.error("Vendor not authenticated");
        router.push("/vendor/login");
      }
    };
    initialize();
  }, [router]);

  if (loading) {
    return (
      <VendorLayout>
        <div className="p-6">
          <p>Loading drivers...</p>
        </div>
      </VendorLayout>
    );
  }

  return (
    <VendorLayout>
      <div className="p-6 space-y-6  overflow-x-auto w-[70vw]">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold">Drivers</h1>
          {vendorId && (
            <DriverFormModal
              onSuccess={() => fetchDriversByVendor(vendorId)}
              vendorId={vendorId}
            >
              <Button disabled={drivers.length >= Number(vendor?.fleetAllowed)}>Add Driver</Button>
            </DriverFormModal>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Total Drivers: {drivers.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver Name</TableHead>
                  <TableHead>Mobile No</TableHead>
                  <TableHead>License No</TableHead>
                  <TableHead>License Validity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>NPS</TableHead>
                  <TableHead>Current Booking</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drivers.map((driver) => (
                  <TableRow key={driver._id}>
                    <TableCell>{driver.driverName}</TableCell>
                    <TableCell>{driver.driverMobileNo}</TableCell>
                    <TableCell>{driver.drivingLicenseNumber}</TableCell>
                    <TableCell>{driver.drivingLicenseValidity}</TableCell>
                    <TableCell>{driver.status}</TableCell>
                    <TableCell>{driver.nps || "0"}</TableCell>
                    <TableCell>{driver.currentBooking || "None"}</TableCell>
                    <TableCell className="flex space-x-2">
                      <DriverFormModal
                        driver={driver}

                        onSuccess={() => fetchDriversByVendor(vendorId!)}
                      >
                        <Button size="sm" variant="outline">Edit</Button>
                      </DriverFormModal>
                      <DriverDeleteRequestModal
                        driverId={driver._id}
                        vendorId={vendorId!} // Non-null assertion since vendorId is set before rendering
                        onSuccess={() => {
                          // Optional: refresh your driver list or perform other actions
                        }}
                      >
                        <Button size="sm" variant="destructive">Request Deletion</Button>
                      </DriverDeleteRequestModal>
                      <DriverBookingHistoryModal driverId={driver._id}>
                        <Button size="sm" variant="outline">Booking History</Button>
                      </DriverBookingHistoryModal>

                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  );
}
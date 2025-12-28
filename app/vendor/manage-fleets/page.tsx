"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import VendorLayout from "@/components/vendor/vendorLayout";
import { CarFormModal } from "@/components/vendor/CarFormModal";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { CarDeleteRequestModal } from "@/components/vendor/CarDeleteRequestModel";

interface Car {
  _id: string;
  carType: string;
  carModal: string;
  carVarient: string;
  sitCapacity: string;
  carRcNumber: string;
  carNumber: string;
  taxValidUpto: string;
  status: string;
  currentBooking: string;
  vendor: string;
}

interface Vendor {
  _id: string;
  fleetAllowed: string;
  plan?: {
    planId?: {
      name?: string;
    };
  };
}

export default function FleetList() {
  const [cars, setCars] = useState<Car[]>([]);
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
      setVendor(data.vendor);
      return data.vendor._id;
    } catch (error) {
      console.error('Failed to fetch logged-in vendor:', error);
      return null;
    }
  };

  const fetchCarsByVendor = async (vendorId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorCar/getVendorCars/${vendorId}`);
      const data = await response.json();
      if (data.success) {
        setCars(data.data);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Failed to fetch cars");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      const vendorId = await fetchLoggedInVendor();
      if (vendorId) {
        setVendorId(vendorId);
        await fetchCarsByVendor(vendorId);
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
          <p>Loading fleet...</p>
        </div>
      </VendorLayout>
    );
  }

  return (
    <VendorLayout>
      <div className="p-6 space-y-6 overflow-x-auto w-[70vw]">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold">Fleet Management</h1>
          {vendorId && (
            <CarFormModal
              onSuccess={() => fetchCarsByVendor(vendorId)}
              vendorId={vendorId}
            >
              <Button disabled={cars.length >= Number(vendor?.fleetAllowed)}>Add Vehicle</Button>
            </CarFormModal>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Total Vehicles: {cars.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Car Type</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Variant</TableHead>
                  <TableHead>Seat Capacity</TableHead>
                  <TableHead>RC Number</TableHead>
                  <TableHead>Car Number</TableHead>
                  <TableHead>Tax Validity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Current Booking</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cars.map((car) => (
                  <TableRow key={car._id}>
                    <TableCell>{car.carType}</TableCell>
                    <TableCell>{car.carModal}</TableCell>
                    <TableCell>{car.carVarient}</TableCell>
                    <TableCell>{car.sitCapacity}</TableCell>
                    <TableCell>{car.carRcNumber}</TableCell>
                    <TableCell>{car.carNumber}</TableCell>
                    <TableCell>{car.taxValidUpto}</TableCell>
                    <TableCell>{car.status || "Available"}</TableCell>
                    <TableCell>{car.currentBooking || "None"}</TableCell>
                    <TableCell className="flex space-x-2">
                      <CarFormModal
                        car={car}
                        onSuccess={() => fetchCarsByVendor(vendorId!)}
                      >
                        <Button size="sm" variant="outline">Edit</Button>
                      </CarFormModal>
                      <CarDeleteRequestModal
                        carId={car._id}
                        vendorId={vendorId!}
                        onSuccess={() => fetchCarsByVendor(vendorId!)}
                      >
                        <Button size="sm" variant="destructive">Request Deletion</Button>
                      </CarDeleteRequestModal>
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
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import VendorLayout from "@/components/vendor/vendorLayout";
import withVendorAuth from "@/components/vendor/withVendorAuth";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { fetchLoggedInVendor } from "@/actions";

interface Vendor {
  _id: string;
  plan: {
    fleets: number;
  };
  fleetAllowed?: number;
}

interface Car {
  _id: string;
  carType: string;
  carModal: string;
  carVarient: string;
  sitCapacity: string;
  carRcNumber: string;
  carNumber: string;
  taxValidUpto: string;
  image?: string;
  carRcBothSide: string;

}

function MyFleet() {
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [form, setForm] = useState<Omit<Car, "_id"> & { _id?: string }>({
    carType: "",
    carModal: "",
    carVarient: "",
    sitCapacity: "",
    carRcNumber: "",
    carNumber: "",
    taxValidUpto: "",
    image: "",
    carRcBothSide: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [rcFile, setRcFile] = useState<File | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const maxAllowed = vendor?.fleetAllowed || 2;

  // Fetch logged-in vendor
  useEffect(() => {
    const getVendor = async () => {
      const data = await fetchLoggedInVendor();
      if (data?.vendor) {
        setVendor(data.vendor);
      } else {
        console.warn("No vendor logged in");
      }
    };

    getVendor();
  }, []);

  // Fetch vendor cars
  useEffect(() => {
    const fetchCars = async () => {
      if (!vendor?._id) return;
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/vendorCar/getVendorCars/${vendor._id}`
        );
        const data = await res.json();
        if (data.success) setCars(data.data);
      } catch (err) {
        console.error("Error fetching cars", err);
      }
    };
    fetchCars();
  }, [vendor]);

  const handleFileUpload = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (data.success) return data.url;
    else throw new Error("File upload failed");
  };

  const handleAddCar = async () => {
    if (cars.length >= maxAllowed) {
      toast.error("Limit Reached: You cannot add more cars.");
      return;
    }

    setIsLoading(true);
    try {
      // const imageUrl = imageFile ? await handleFileUpload(imageFile) : "";
      // const rcUrl = rcFile ? await handleFileUpload(rcFile) : "";

      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorCar/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          // image: imageUrl,
          // carRcBothSide: rcUrl,
          vendor: vendor?._id,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setCars([...cars, data.data]);
        toast.success("Car Added Successfully");
        resetForm();
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      console.error("Add car error:", err);
      toast.error(String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditCar = (car: Car) => {
    setForm(car);
    setIsEditModalOpen(true);
  };

  const handleUpdateCar = async () => {
    if (!form._id) return;

    setIsLoading(true);
    try {
      let imageUrl = form.image;
      let rcUrl = form.carRcBothSide;

      if (imageFile) {
        imageUrl = await handleFileUpload(imageFile);
      }
      if (rcFile) {
        rcUrl = await handleFileUpload(rcFile);
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorCar/updateOne/${form._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          // image: imageUrl,
          // carRcBothSide: rcUrl,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setCars(cars.map(car => car._id === form._id ? data.data : car));
        toast.success("Car Updated Successfully");
        setIsEditModalOpen(false);
        resetForm();
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      console.error("Update car error:", err);
      toast.error(String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCar = async (carId: string) => {
    if (window.confirm("Are you sure you want to delete this car?")) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorCar/vendor-car/${carId}`, {
          method: "DELETE",
        });

        const data = await res.json();
        if (data.success) {
          setCars(cars.filter(car => car._id !== carId));
          toast.success("Car Deleted Successfully");
        } else {
          throw new Error(data.message);
        }
      } catch (err) {
        console.error("Delete car error:", err);
        toast.error(String(err));
      }
    }
  };

  const resetForm = () => {
    setForm({
      carType: "",
      carModal: "",
      carVarient: "",
      sitCapacity: "",
      carRcNumber: "",
      carNumber: "",
      taxValidUpto: "",
      image: "",
      carRcBothSide: "",
    });
    setImageFile(null);
    setRcFile(null);
  };

  return (
    <VendorLayout>
      <div className="p-4 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>My Fleet ({cars.length}/{maxAllowed})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Car Type</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Variant</TableHead>
                  <TableHead>Seats</TableHead>
                  <TableHead>RC Number</TableHead>
                  <TableHead>Car Number</TableHead>
                  <TableHead>Tax Valid Until</TableHead>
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
                    <TableCell>
                      {format(new Date(car.taxValidUpto), "MM/dd/yyyy")}
                    </TableCell>
                    <TableCell className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditCar(car)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteCar(car._id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {cars.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center">
                      No cars added yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add New Car</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Car Type", key: "carType" },
              { label: "Car Model", key: "carModal" },
              { label: "Car Variant (Petrol/Diesel/EV/CNG)", key: "carVarient" },
              { label: "Seat Capacity", key: "sitCapacity" },
              { label: "Car RC Number", key: "carRcNumber" },
              { label: "Car Number", key: "carNumber" },
              { label: "Tax Valid Upto", key: "taxValidUpto", type: "date" },
            ].map((item) => (
              <div key={item.key}>
                <Label>{item.label}</Label>
                <Input
                  type={item.type || "text"}
                  value={(form as any)[item.key]}
                  onChange={(e) =>
                    setForm({ ...form, [item.key]: e.target.value })
                  }
                />
              </div>
            ))}
            <div>
              <Label>Car Image</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </div>
            <div>
              <Label>RC Document (Both Sides)</Label>
              <Input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => setRcFile(e.target.files?.[0] || null)}
              />
            </div>
            <Button
              onClick={handleAddCar}
              disabled={cars.length >= maxAllowed || isLoading}
            >
              {isLoading ? "Adding..." : "Add Car"}
            </Button>
          </CardContent>
        </Card>

        {/* Edit Modal */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Car Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {[
                { label: "Car Type", key: "carType" },
                { label: "Car Model", key: "carModal" },
                { label: "Car Variant", key: "carVarient" },
                { label: "Seat Capacity", key: "sitCapacity" },
                { label: "Car RC Number", key: "carRcNumber" },
                { label: "Car Number", key: "carNumber" },
                { label: "Tax Valid Upto", key: "taxValidUpto", type: "date" },
              ].map((item) => (
                <div key={item.key}>
                  <Label>{item.label}</Label>
                  <Input
                    type={item.type || "text"}
                    value={(form as any)[item.key]}
                    onChange={(e) =>
                      setForm({ ...form, [item.key]: e.target.value })
                    }
                  />
                </div>
              ))}
              <div>
                <Label>Car Image</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
                {form.image && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">Current Image:</p>
                    <img
                      src={form.image}
                      alt="Car"
                      className="h-20 object-contain"
                    />
                  </div>
                )}
              </div>
              <div>
                <Label>RC Document (Both Sides)</Label>
                <Input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setRcFile(e.target.files?.[0] || null)}
                />
                {form.carRcBothSide && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">Current RC:</p>
                    <img
                      src={form.carRcBothSide}
                      alt="RC Document"
                      className="h-20 object-contain"
                    />
                  </div>
                )}
              </div>
              <Button
                onClick={handleUpdateCar}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? "Updating..." : "Update Car"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </VendorLayout>
  );
}

export default withVendorAuth(MyFleet);
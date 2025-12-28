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
    drivers: number;
  };
  driverAllowed?: number;
}

interface Driver {
  _id: string;
  driverName: string;
  driverAddress: string;
  driverPin: string;
  driverMobileNo: string;
  driverEmail: string;
  alternativeName: string;
  alternativePhone: string;
  relationshipWithAlternative: string;
  aadharNumber: string;
  aadharFrontImage?: string;
  aadharBackImage?: string;
  panNumber: string;
  panFrontImage?: string;
  panBackImage?: string;
  drivingLicenseNumber: string;
  drivingLicenseFrontImage?: string;
  drivingLicenseBackImage?: string;
  createdAt: string;
  updatedAt: string;
}

function MyDrivers() {
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [form, setForm] = useState<Omit<Driver, "_id" | "createdAt" | "updatedAt"> & { _id?: string }>({
    driverName: "",
    driverAddress: "",
    driverPin: "",
    driverMobileNo: "",
    driverEmail: "",
    alternativeName: "",
    alternativePhone: "",
    relationshipWithAlternative: "",
    aadharNumber: "",
    aadharFrontImage: "",
    aadharBackImage: "",
    panNumber: "",
    panFrontImage: "",
    panBackImage: "",
    drivingLicenseNumber: "",
    drivingLicenseFrontImage: "",
    drivingLicenseBackImage: "",
  });
  const [aadharFrontFile, setAadharFrontFile] = useState<File | null>(null);
  const [aadharBackFile, setAadharBackFile] = useState<File | null>(null);
  const [panFrontFile, setPanFrontFile] = useState<File | null>(null);
  const [panBackFile, setPanBackFile] = useState<File | null>(null);
  const [licenseFrontFile, setLicenseFrontFile] = useState<File | null>(null);
  const [licenseBackFile, setLicenseBackFile] = useState<File | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  
  const maxAllowed = vendor?.driverAllowed || 2;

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

  // Fetch vendor drivers
  useEffect(() => {
    const fetchDrivers = async () => {
      if (!vendor?._id) return;
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/driverVendors/${vendor._id}`
        );
        const data = await res.json();
        if (data.success) setDrivers(data.data);
      } catch (err) {
        console.error("Error fetching drivers", err);
      }
    };
    fetchDrivers();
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

  const handleAddDriver = async () => {
    if (drivers.length >= maxAllowed) {
      toast.error("Limit Reached: You cannot add more drivers.");
      return;
    }

    setIsLoading(true);
    try {
      // Upload all files if they exist
      const uploads = [];
      // if (aadharFrontFile) uploads.push(handleFileUpload(aadharFrontFile).then(url => ({ key: 'aadharFrontImage', url })));
      // if (aadharBackFile) uploads.push(handleFileUpload(aadharBackFile).then(url => ({ key: 'aadharBackImage', url })));
      // if (panFrontFile) uploads.push(handleFileUpload(panFrontFile).then(url => ({ key: 'panFrontImage', url })));
      // if (panBackFile) uploads.push(handleFileUpload(panBackFile).then(url => ({ key: 'panBackImage', url })));
      // if (licenseFrontFile) uploads.push(handleFileUpload(licenseFrontFile).then(url => ({ key: 'drivingLicenseFrontImage', url })));
      // if (licenseBackFile) uploads.push(handleFileUpload(licenseBackFile).then(url => ({ key: 'drivingLicenseBackImage', url })));

      // const uploadedFiles = await Promise.all(uploads);
      const formWithImages = { ...form };

      // uploadedFiles.forEach(({ key, url }) => {
      //   formWithImages[key] = url;
      // });

      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formWithImages,
          vendorId: vendor?._id,
          driverVendor : vendor?._id
        }),
      });

      const data = await res.json();
      if (data.success) {
        setDrivers([...drivers, data.data]);
        toast.success("Driver Added Successfully");
        resetForm();
      } else {
        toast.error("Fill required feilds");
      }
    } catch (err) {
      console.error("Add driver error:", err);
      toast.error(String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditDriver = (driver: Driver) => {
    setForm(driver);
    setIsEditModalOpen(true);
  };

  const handleUpdateDriver = async () => {
    if (!form._id) return;

    setIsLoading(true);
    try {
      // Create an object to hold the updated form data
      const updatedForm = { ...form };

      // Upload new files if they exist and update the corresponding fields
      if (aadharFrontFile) {
        updatedForm.aadharFrontImage = await handleFileUpload(aadharFrontFile);
      }
      if (aadharBackFile) {
        updatedForm.aadharBackImage = await handleFileUpload(aadharBackFile);
      }
      if (panFrontFile) {
        updatedForm.panFrontImage = await handleFileUpload(panFrontFile);
      }
      if (panBackFile) {
        updatedForm.panBackImage = await handleFileUpload(panBackFile);
      }
      if (licenseFrontFile) {
        updatedForm.drivingLicenseFrontImage = await handleFileUpload(licenseFrontFile);
      }
      if (licenseBackFile) {
        updatedForm.drivingLicenseBackImage = await handleFileUpload(licenseBackFile);
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/updateOne/${form._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedForm),
      });

      const data = await res.json();
      if (data.success) {
        setDrivers(drivers.map(driver => driver._id === form._id ? data.data : driver));
        toast.success("Driver Updated Successfully");
        setIsEditModalOpen(false);
        resetForm();
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      console.error("Update driver error:", err);
      toast.error(String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDriver = async (driverId: string) => {
    if (window.confirm("Are you sure you want to delete this driver?")) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/deleteOne/${driverId}`, {
          method: "DELETE",
        });

        const data = await res.json();
        if (data.success) {
          setDrivers(drivers.filter(driver => driver._id !== driverId));
          toast.success("Driver Deleted Successfully");
        } else {
          throw new Error(data.message);
        }
      } catch (err) {
        console.error("Delete driver error:", err);
        toast.error(String(err));
      }
    }
  };

  const resetForm = () => {
    setForm({
      driverName: "",
      driverAddress: "",
      driverPin : "",
      driverMobileNo: "",
      driverEmail: "",
      alternativeName: "",
      alternativePhone: "",
      relationshipWithAlternative: "",
      aadharNumber: "",
      aadharFrontImage: "",
      aadharBackImage: "",
      panNumber: "",
      panFrontImage: "",
      panBackImage: "",
      drivingLicenseNumber: "",
      drivingLicenseFrontImage: "",
      drivingLicenseBackImage: "",
    });
    setAadharFrontFile(null);
    setAadharBackFile(null);
    setPanFrontFile(null);
    setPanBackFile(null);
    setLicenseFrontFile(null);
    setLicenseBackFile(null);
  };

  return (
    <VendorLayout>
      <div className="w-full space-y-6 ">
        <Card  className="max-w-full overflow-x-auto">
          <CardHeader>
            <CardTitle>My Drivers ({drivers.length}/{maxAllowed})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver Name</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Aadhar</TableHead>
                  <TableHead>PAN</TableHead>
                  <TableHead>License</TableHead>
                  <TableHead>Added On</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drivers.map((driver) => (
                  <TableRow key={driver._id}>
                    <TableCell>{driver.driverName}</TableCell>
                    <TableCell>{driver.driverMobileNo}</TableCell>
                    <TableCell>{driver.driverEmail}</TableCell>
                    <TableCell>{driver.aadharNumber}</TableCell>
                    <TableCell>{driver.panNumber}</TableCell>
                    <TableCell>{driver.drivingLicenseNumber}</TableCell>
                    <TableCell>
                      {format(new Date(driver.createdAt), "MM/dd/yyyy")}
                    </TableCell>
                    <TableCell className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditDriver(driver)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteDriver(driver._id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {drivers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center">
                      No drivers added yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add New Driver</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="font-medium">Personal Information</h3>
                {[
                  { label: "Driver Name", key: "driverName" },
                  { label: "Driver Address", key: "driverAddress" },
                  { label: "Driver Pin", key: "driverPin" },
                  { label: "Mobile Number", key: "driverMobileNo", type: "tel" },
                  { label: "Email", key: "driverEmail", type: "email" },
                ].map((item) => (
                  <div key={item.key}>
                    <Label>{item.label}</Label>
                    <Input
                      required
                      type={item.type || "text"}
                      value={(form as any)[item.key]}
                      onChange={(e) =>
                        setForm({ ...form, [item.key]: e.target.value })
                      }
                    />
                  </div>
                ))}
              </div>

              {/* Emergency Contact */}
              <div className="space-y-4">
                <h3 className="font-medium">Emergency Contact</h3>
                {[
                  { label: "Alternative Contact Name", key: "alternativeName" },
                  { label: "Alternative Phone", key: "alternativePhone", type: "tel" },
                  { label: "Relationship", key: "relationshipWithAlternative" },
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
              </div>

              {/* Aadhar Details */}
              <div className="space-y-4">
                <h3 className="font-medium">Aadhar Details</h3>
                <div>
                  <Label>Aadhar Number</Label>
                  <Input
                    type="text"
                    value={form.aadharNumber}
                    onChange={(e) =>
                      setForm({ ...form, aadharNumber: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Aadhar Front Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAadharFrontFile(e.target.files?.[0] || null)}
                  />
                </div>
                <div>
                  <Label>Aadhar Back Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAadharBackFile(e.target.files?.[0] || null)}
                  />
                </div>
              </div>

              {/* PAN Details */}
              <div className="space-y-4">
                <h3 className="font-medium">PAN Details</h3>
                <div>
                  <Label>PAN Number</Label>
                  <Input
                    type="text"
                    value={form.panNumber}
                    onChange={(e) =>
                      setForm({ ...form, panNumber: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>PAN Front Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPanFrontFile(e.target.files?.[0] || null)}
                  />
                </div>
                <div>
                  <Label>PAN Back Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPanBackFile(e.target.files?.[0] || null)}
                  />
                </div>
              </div>

              {/* Driving License Details */}
              <div className="space-y-4">
                <h3 className="font-medium">Driving License</h3>
                <div>
                  <Label>License Number</Label>
                  <Input
                    type="text"
                    value={form.drivingLicenseNumber}
                    onChange={(e) =>
                      setForm({ ...form, drivingLicenseNumber: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>License Front Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLicenseFrontFile(e.target.files?.[0] || null)}
                  />
                </div>
                <div>
                  <Label>License Back Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLicenseBackFile(e.target.files?.[0] || null)}
                  />
                </div>
              </div>
            </div>

            <Button
              onClick={handleAddDriver}
              disabled={drivers.length >= maxAllowed || isLoading}
              className="w-full mt-4"
            >
              {isLoading ? "Adding..." : "Add Driver"}
            </Button>
          </CardContent>
        </Card>

        {/* Edit Modal */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="max-w-4xl overflow-y-auto max-h-screen">
            <DialogHeader>
              <DialogTitle>Edit Driver Details</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="font-medium">Personal Information</h3>
                {[
                  { label: "Driver Name", key: "driverName" },
                  { label: "Driver Address", key: "driverAddress" },
                  { label: "Driver Pin", key: "driverPin" },
                  { label: "Mobile Number", key: "driverMobileNo", type: "tel" },
                  { label: "Email", key: "driverEmail", type: "email" },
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
              </div>

              {/* Emergency Contact */}
              <div className="space-y-4">
                <h3 className="font-medium">Emergency Contact</h3>
                {[
                  { label: "Alternative Contact Name", key: "alternativeName" },
                  { label: "Alternative Phone", key: "alternativePhone", type: "tel" },
                  { label: "Relationship", key: "relationshipWithAlternative" },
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
              </div>

              {/* Aadhar Details */}
              <div className="space-y-4">
                <h3 className="font-medium">Aadhar Details</h3>
                <div>
                  <Label>Aadhar Number</Label>
                  <Input
                    type="text"
                    value={form.aadharNumber}
                    onChange={(e) =>
                      setForm({ ...form, aadharNumber: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Aadhar Front Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAadharFrontFile(e.target.files?.[0] || null)}
                  />
                  {form.aadharFrontImage && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">Current Image:</p>
                      <img
                        src={form.aadharFrontImage}
                        alt="Aadhar Front"
                        className="h-20 object-contain"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <Label>Aadhar Back Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAadharBackFile(e.target.files?.[0] || null)}
                  />
                  {form.aadharBackImage && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">Current Image:</p>
                      <img
                        src={form.aadharBackImage}
                        alt="Aadhar Back"
                        className="h-20 object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* PAN Details */}
              <div className="space-y-4">
                <h3 className="font-medium">PAN Details</h3>
                <div>
                  <Label>PAN Number</Label>
                  <Input
                    type="text"
                    value={form.panNumber}
                    onChange={(e) =>
                      setForm({ ...form, panNumber: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>PAN Front Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPanFrontFile(e.target.files?.[0] || null)}
                  />
                  {form.panFrontImage && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">Current Image:</p>
                      <img
                        src={form.panFrontImage}
                        alt="PAN Front"
                        className="h-20 object-contain"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <Label>PAN Back Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPanBackFile(e.target.files?.[0] || null)}
                  />
                  {form.panBackImage && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">Current Image:</p>
                      <img
                        src={form.panBackImage}
                        alt="PAN Back"
                        className="h-20 object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Driving License Details */}
              <div className="space-y-4">
                <h3 className="font-medium">Driving License</h3>
                <div>
                  <Label>License Number</Label>
                  <Input
                    type="text"
                    value={form.drivingLicenseNumber}
                    onChange={(e) =>
                      setForm({ ...form, drivingLicenseNumber: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>License Front Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLicenseFrontFile(e.target.files?.[0] || null)}
                  />
                  {form.drivingLicenseFrontImage && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">Current Image:</p>
                      <img
                        src={form.drivingLicenseFrontImage}
                        alt="License Front"
                        className="h-20 object-contain"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <Label>License Back Image</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLicenseBackFile(e.target.files?.[0] || null)}
                  />
                  {form.drivingLicenseBackImage && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">Current Image:</p>
                      <img
                        src={form.drivingLicenseBackImage}
                        alt="License Back"
                        className="h-20 object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
            <Button
              onClick={handleUpdateDriver}
              disabled={isLoading}
              className="w-full mt-4"
            >
              {isLoading ? "Updating..." : "Update Driver"}
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    </VendorLayout>
  );
}

export default withVendorAuth(MyDrivers);
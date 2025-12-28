
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";

interface DriverFormValues {
  driverName: string;
  driverAddress: string;
  driverPin: string;
  driverMobileNo: string;
  driverEmail: string;
  alternativeName: string;
  alternativePhone: string;
  relationshipWithAlternative: string;
  aadharNumber: string;
  panNumber: string;
  drivingLicenseNumber: string;
  drivingLicenseValidity: string;
  // Dummy image fields (non-functional)
  aadharFrontImage?: string;
  aadharBackImage?: string;
  panFrontImage?: string;
  panBackImage?: string;
  drivingLicenseFrontImage?: string;
  drivingLicenseBackImage?: string;
}

interface DriverFormModalProps {
  driver?: any;
  onSuccess: () => void;
  children: React.ReactNode;
  vendorId?: string;
}

export function DriverFormModal({ driver, onSuccess, children, vendorId }: DriverFormModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<DriverFormValues>({
    driverName: "",
    driverAddress: "",
    driverPin: "",
    driverMobileNo: "",
    driverEmail: "",
    alternativeName: "",
    alternativePhone: "",
    relationshipWithAlternative: "",
    aadharNumber: "",
    panNumber: "",
    drivingLicenseNumber: "",
    drivingLicenseValidity: "",
  });
  const [errors, setErrors] = useState<Partial<DriverFormValues>>({});

  useEffect(() => {
    if (driver && open) {
      setFormData({
        driverName: driver.driverName || "",
        driverAddress: driver.driverAddress || "",
        driverPin: driver.driverPin || "",
        driverMobileNo: driver.driverMobileNo || "",
        driverEmail: driver.driverEmail || "",
        alternativeName: driver.alternativeName || "",
        alternativePhone: driver.alternativePhone || "",
        relationshipWithAlternative: driver.relationshipWithAlternative || "",
        aadharNumber: driver.aadharNumber || "",
        panNumber: driver.panNumber || "",
        drivingLicenseNumber: driver.drivingLicenseNumber || "",
        drivingLicenseValidity: driver.drivingLicenseValidity || "",
        // Dummy image values
        aadharFrontImage: driver.aadharFrontImage || "",
        aadharBackImage: driver.aadharBackImage || "",
        panFrontImage: driver.panFrontImage || "",
        panBackImage: driver.panBackImage || "",
        drivingLicenseFrontImage: driver.drivingLicenseFrontImage || "",
        drivingLicenseBackImage: driver.drivingLicenseBackImage || "",
      });
    } else {
      setFormData({
        driverName: "",
        driverAddress: "",
        driverPin: "",
        driverMobileNo: "",
        driverEmail: "",
        alternativeName: "",
        alternativePhone: "",
        relationshipWithAlternative: "",
        aadharNumber: "",
        panNumber: "",
        drivingLicenseNumber: "",
        drivingLicenseValidity: "",
        // Initialize empty image fields
        aadharFrontImage: "",
        aadharBackImage: "",
        panFrontImage: "",
        panBackImage: "",
        drivingLicenseFrontImage: "",
        drivingLicenseBackImage: "",
      });
    }
    setErrors({});
  }, [driver, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof DriverFormValues]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  // Dummy image upload handler (non-functional)
  const handleDummyImageUpload = (fieldName: keyof DriverFormValues) => {
    toast("Image upload functionality will be implemented later", { icon: "ℹ️" });
    // In future, this will actually upload images
    setFormData(prev => ({ 
      ...prev, 
      [fieldName]: "dummy_image_url_placeholder" 
    }));
  };

  const validateForm = () => {
    const newErrors: Partial<DriverFormValues> = {};
    
    if (!formData.driverName) newErrors.driverName = "Driver name is required";
    if (!formData.driverAddress) newErrors.driverAddress = "Address is required";
    if (!formData.driverPin) newErrors.driverPin = "Pin is required";
    if (!formData.driverMobileNo || formData.driverMobileNo.length < 10) 
      newErrors.driverMobileNo = "Valid mobile number is required";
    if (!formData.driverEmail || !/^\S+@\S+\.\S+$/.test(formData.driverEmail)) 
      newErrors.driverEmail = "Valid email is required";
    if (!formData.alternativeName) newErrors.alternativeName = "Alternative name is required";
    if (!formData.alternativePhone || formData.alternativePhone.length < 10) 
      newErrors.alternativePhone = "Valid alternative phone is required";
    if (!formData.relationshipWithAlternative) 
      newErrors.relationshipWithAlternative = "Relationship is required";
    if (!formData.aadharNumber || formData.aadharNumber.length < 12) 
      newErrors.aadharNumber = "Valid Aadhar number is required";
    if (!formData.panNumber || formData.panNumber.length < 10) 
      newErrors.panNumber = "Valid PAN number is required";
    if (!formData.drivingLicenseNumber) 
      newErrors.drivingLicenseNumber = "License number is required";
    if (!formData.drivingLicenseValidity) 
      newErrors.drivingLicenseValidity = "License validity is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        driverVendor: vendorId, // Include vendorId in the payload
        status: "Pending" // Automatically set status to Pending
      };

      const url = driver 
        ? `${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/updateOne/${driver._id}`
        : `${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/create`;
      const method = driver ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message);
      }

      toast.success(driver ? "Driver updated successfully" : "Driver added successfully");
      setOpen(false);
      onSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {driver ? "Edit Driver" : "Add New Driver"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="font-medium">Personal Information</h3>
              <div>
                <label className="block text-sm font-medium mb-1">Driver Name*</label>
                <Input
                  name="driverName"
                  value={formData.driverName}
                  onChange={handleChange}
                  placeholder="Enter driver name"
                />
                {errors.driverName && <p className="text-sm text-red-500 mt-1">{errors.driverName}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Address*</label>
                <Input
                  name="driverAddress"
                  value={formData.driverAddress}
                  onChange={handleChange}
                  placeholder="Enter address"
                />
                {errors.driverAddress && <p className="text-sm text-red-500 mt-1">{errors.driverAddress}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Driver Pin*</label>
                <Input
                  name="driverPin"
                  value={formData.driverPin}
                  onChange={handleChange}
                  placeholder="Enter Pin"
                />
                {errors.driverPin && <p className="text-sm text-red-500 mt-1">{errors.driverPin}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Mobile No*</label>
                <Input
                  name="driverMobileNo"
                  value={formData.driverMobileNo}
                  onChange={handleChange}
                  placeholder="Enter mobile number"
                  type="tel"
                />
                {errors.driverMobileNo && <p className="text-sm text-red-500 mt-1">{errors.driverMobileNo}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Email*</label>
                <Input
                  name="driverEmail"
                  value={formData.driverEmail}
                  onChange={handleChange}
                  placeholder="Enter email"
                  type="email"
                />
                {errors.driverEmail && <p className="text-sm text-red-500 mt-1">{errors.driverEmail}</p>}
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="space-y-4">
              <h3 className="font-medium">Emergency Contact</h3>
              <div>
                <label className="block text-sm font-medium mb-1">Alternative Contact Name*</label>
                <Input
                  name="alternativeName"
                  value={formData.alternativeName}
                  onChange={handleChange}
                  placeholder="Enter name"
                />
                {errors.alternativeName && <p className="text-sm text-red-500 mt-1">{errors.alternativeName}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Alternative Phone*</label>
                <Input
                  name="alternativePhone"
                  value={formData.alternativePhone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  type="tel"
                />
                {errors.alternativePhone && <p className="text-sm text-red-500 mt-1">{errors.alternativePhone}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Relationship*</label>
                <Input
                  name="relationshipWithAlternative"
                  value={formData.relationshipWithAlternative}
                  onChange={handleChange}
                  placeholder="Enter relationship"
                />
                {errors.relationshipWithAlternative && <p className="text-sm text-red-500 mt-1">{errors.relationshipWithAlternative}</p>}
              </div>
            </div>

            {/* Aadhar Card Images */}
            <div className="space-y-4">
              <h3 className="font-medium">Aadhar Card</h3>
              <div>
                <label className="block text-sm font-medium mb-1">Aadhar Number*</label>
                <Input
                  name="aadharNumber"
                  value={formData.aadharNumber}
                  onChange={handleChange}
                  placeholder="Enter Aadhar number"
                />
                {errors.aadharNumber && <p className="text-sm text-red-500 mt-1">{errors.aadharNumber}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Front Image</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={() => handleDummyImageUpload("aadharFrontImage")}
                  disabled
                />
                <p className="text-xs text-muted-foreground mt-1">Image upload coming soon</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Back Image</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={() => handleDummyImageUpload("aadharBackImage")}
                  disabled
                />
                <p className="text-xs text-muted-foreground mt-1">Image upload coming soon</p>
              </div>
            </div>

            {/* PAN Card Images */}
            <div className="space-y-4">
              <h3 className="font-medium">PAN Card</h3>
              <div>
                <label className="block text-sm font-medium mb-1">PAN Number*</label>
                <Input
                  name="panNumber"
                  value={formData.panNumber}
                  onChange={handleChange}
                  placeholder="Enter PAN number"
                />
                {errors.panNumber && <p className="text-sm text-red-500 mt-1">{errors.panNumber}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Front Image</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={() => handleDummyImageUpload("panFrontImage")}
                  disabled
                />
                <p className="text-xs text-muted-foreground mt-1">Image upload coming soon</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Back Image</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={() => handleDummyImageUpload("panBackImage")}
                  disabled
                />
                <p className="text-xs text-muted-foreground mt-1">Image upload coming soon</p>
              </div>
            </div>

            {/* License Information */}
            <div className="space-y-4">
              <h3 className="font-medium">Driving License</h3>
              <div>
                <label className="block text-sm font-medium mb-1">License Number*</label>
                <Input
                  name="drivingLicenseNumber"
                  value={formData.drivingLicenseNumber}
                  onChange={handleChange}
                  placeholder="Enter license number"
                />
                {errors.drivingLicenseNumber && <p className="text-sm text-red-500 mt-1">{errors.drivingLicenseNumber}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">License Validity*</label>
                <Input
                  type="date"
                  name="drivingLicenseValidity"
                  value={formData.drivingLicenseValidity}
                  onChange={handleChange}
                />
                {errors.drivingLicenseValidity && <p className="text-sm text-red-500 mt-1">{errors.drivingLicenseValidity}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Front Image</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={() => handleDummyImageUpload("drivingLicenseFrontImage")}
                  disabled
                />
                <p className="text-xs text-muted-foreground mt-1">Image upload coming soon</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Back Image</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={() => handleDummyImageUpload("drivingLicenseBackImage")}
                  disabled
                />
                <p className="text-xs text-muted-foreground mt-1">Image upload coming soon</p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Driver"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
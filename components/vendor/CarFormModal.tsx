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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";

interface CarFormValues {
  carType: string;
  carModal: string;
  carVarient: string;
  sitCapacity: string;
  carRcNumber: string;
  carNumber: string;
  taxValidUpto: string;
  // Dummy image fields
  image?: string;
  carRcBothSide?: string;
}

interface CarFormModalProps {
  car?: any;
  onSuccess: () => void;
  children: React.ReactNode;
  vendorId?: string;
}

export function CarFormModal({ car, onSuccess, children, vendorId }: CarFormModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CarFormValues>({
    carType: "",
    carModal: "",
    carVarient: "",
    sitCapacity: "",
    carRcNumber: "",
    carNumber: "",
    taxValidUpto: "",
  });
  const [errors, setErrors] = useState<Partial<CarFormValues>>({});

  useEffect(() => {
    if (car && open) {
      setFormData({
        carType: car.carType || "",
        carModal: car.carModal || "",
        carVarient: car.carVarient || "",
        sitCapacity: car.sitCapacity || "",
        carRcNumber: car.carRcNumber || "",
        carNumber: car.carNumber || "",
        taxValidUpto: car.taxValidUpto || "",
        image: car.image || "",
        carRcBothSide: car.carRcBothSide || "",
      });
    } else {
      setFormData({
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
    }
    setErrors({});
  }, [car, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof CarFormValues]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof CarFormValues]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleDummyImageUpload = (fieldName: keyof CarFormValues) => {
    toast("Image upload functionality will be implemented later", { icon: "ℹ️" });
    setFormData(prev => ({ 
      ...prev, 
      [fieldName]: "dummy_image_url_placeholder" 
    }));
  };

  const validateForm = () => {
    const newErrors: Partial<CarFormValues> = {};
    
    if (!formData.carType) newErrors.carType = "Car type is required";
    if (!formData.carModal) newErrors.carModal = "Model is required";
    if (!formData.carVarient) newErrors.carVarient = "Variant is required";
    if (!formData.sitCapacity) newErrors.sitCapacity = "Seat capacity is required";
    if (!formData.carRcNumber) newErrors.carRcNumber = "RC number is required";
    if (!formData.carNumber) newErrors.carNumber = "Car number is required";
    if (!formData.taxValidUpto) newErrors.taxValidUpto = "Tax validity is required";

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
        vendor: vendorId,
        status: "Available"
      };

      const url = car 
        ? `${process.env.NEXT_PUBLIC_baseURL}/api/vendorCar/updateOne/${car._id}`
        : `${process.env.NEXT_PUBLIC_baseURL}/api/vendorCar/create`;
      const method = car ? 'PUT' : 'POST';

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

      toast.success(car ? "Car updated successfully" : "Car added successfully");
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
            {car ? "Edit Vehicle" : "Add New Vehicle"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Vehicle Information */}
            <div className="space-y-4">
              <h3 className="font-medium">Vehicle Information</h3>
              
              <div>
                <label className="block text-sm font-medium mb-1">Car Type*</label>
                <Select
                  value={formData.carType}
                  onValueChange={(value) => handleSelectChange("carType", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select car type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sedan">Sedan</SelectItem>
                    <SelectItem value="SUV">SUV</SelectItem>
                    <SelectItem value="Hatchback">Hatchback</SelectItem>
                    <SelectItem value="MPV">MPV</SelectItem>
                    <SelectItem value="Luxury">Luxury</SelectItem>
                  </SelectContent>
                </Select>
                {errors.carType && <p className="text-sm text-red-500 mt-1">{errors.carType}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Model*</label>
                <Input
                  name="carModal"
                  value={formData.carModal}
                  onChange={handleChange}
                  placeholder="Enter car model"
                />
                {errors.carModal && <p className="text-sm text-red-500 mt-1">{errors.carModal}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Variant*</label>
                <Select
                  value={formData.carVarient}
                  onValueChange={(value) => handleSelectChange("carVarient", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select fuel type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Petrol">Petrol</SelectItem>
                    <SelectItem value="Diesel">Diesel</SelectItem>
                    <SelectItem value="CNG">CNG</SelectItem>
                    <SelectItem value="Electric">Electric</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
                {errors.carVarient && <p className="text-sm text-red-500 mt-1">{errors.carVarient}</p>}
              </div>
            </div>

            {/* Capacity and Numbers */}
            <div className="space-y-4">
              <h3 className="font-medium">Details</h3>
              
              <div>
                <label className="block text-sm font-medium mb-1">Seat Capacity*</label>
                <Select
                  value={formData.sitCapacity}
                  onValueChange={(value) => handleSelectChange("sitCapacity", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select capacity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="6">6</SelectItem>
                    <SelectItem value="7">7</SelectItem>
                    <SelectItem value="8">8</SelectItem>
                  </SelectContent>
                </Select>
                {errors.sitCapacity && <p className="text-sm text-red-500 mt-1">{errors.sitCapacity}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">RC Number*</label>
                <Input
                  name="carRcNumber"
                  value={formData.carRcNumber}
                  onChange={handleChange}
                  placeholder="Enter RC number"
                />
                {errors.carRcNumber && <p className="text-sm text-red-500 mt-1">{errors.carRcNumber}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Car Number*</label>
                <Input
                  name="carNumber"
                  value={formData.carNumber}
                  onChange={handleChange}
                  placeholder="Enter car number"
                />
                {errors.carNumber && <p className="text-sm text-red-500 mt-1">{errors.carNumber}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Tax Validity*</label>
                <Input
                  type="date"
                  name="taxValidUpto"
                  value={formData.taxValidUpto}
                  onChange={handleChange}
                />
                {errors.taxValidUpto && <p className="text-sm text-red-500 mt-1">{errors.taxValidUpto}</p>}
              </div>
            </div>

            {/* Images */}
            <div className="space-y-4">
              <h3 className="font-medium">Car Images</h3>
              
              <div>
                <label className="block text-sm font-medium mb-1">Main Image</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={() => handleDummyImageUpload("image")}
                  disabled
                />
                <p className="text-xs text-muted-foreground mt-1">Image upload coming soon</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">RC Images (Both Sides)</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={() => handleDummyImageUpload("carRcBothSide")}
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
              {loading ? "Saving..." : "Save Vehicle"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
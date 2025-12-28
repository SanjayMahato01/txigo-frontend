"use client"
import { useState, useRef, ChangeEvent, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ChevronRight, Truck, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FleetsSectionProps {
  completed: boolean;
  onComplete: () => void;
}

const FleetsSection = ({ completed,onComplete }: FleetsSectionProps) => {
  const [driverData, setDriverData] = useState({
    phone: "",
    vehicle: {
      rcNo: "",
      registeredDate: "",
      category: "",
      carType: "",
      city: "",
      seat: "",
      rcImage: {
        front: "",
        back: ""
      },
      carImage: {
        front: "",
        back: ""
      }
    }
  });

  const [previewImages, setPreviewImages] = useState({
    rcFrontImage: '',
    rcBackImage: '',
    carFrontImage: '',
    carBackImage: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRefs = {
    rcFrontImage: useRef<HTMLInputElement>(null),
    rcBackImage: useRef<HTMLInputElement>(null),
    carFrontImage: useRef<HTMLInputElement>(null),
    carBackImage: useRef<HTMLInputElement>(null),
  };

  // Car type and seat options
  const carTypeOptions = [
    "MINI/HATCHBACK",
    "SEDAN",
    "SUV",
    "SUV+",
    "13 SEATER TRAVELLER",
    "17 SEATER TRAVELLER",
    "24 SEATER TRAVELLER"
  ];

  const seatOptions = [
    "4 seater",
    "6 seater",
    "13 seater",
    "17 seater",
    "24 seater"
  ];

  const categoryOptions = ["petrol", "diesel", "cng", "ev"];

  // Generate random filename with original extension
  const generateRandomFilename = (originalName: string = 'image.jpg') => {
    const randomString = Math.random().toString(36).substring(2, 15);
    const timestamp = Date.now();
    const extension = originalName.split('.').pop() || 'jpg';
    return `${timestamp}-${randomString}.${extension}`;
  };

  // Load data from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedDriverData = localStorage.getItem('driverFormData');
      if (savedDriverData) {
        const parsedData = JSON.parse(savedDriverData);
        setDriverData(prev => ({
          ...prev,
          phone: parsedData.phone || "",
          vehicle: parsedData.vehicle || {
            rcNo: "",
            registeredDate: "",
            category: "",
            carType: "",
            city: "",
            seat: "",
            rcImage: { front: "", back: "" },
            carImage: { front: "", back: "" }
          }
        }));
      }
    }
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, field: keyof typeof fileInputRefs) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setPreviewImages(prev => ({ ...prev, [field]: result }));

        // Update the corresponding vehicle image field
        if (field === 'rcFrontImage') {
          setDriverData(prev => ({
            ...prev,
            vehicle: {
              ...prev.vehicle,
              rcImage: {
                ...prev.vehicle.rcImage,
                front: result
              }
            }
          }));
        } else if (field === 'rcBackImage') {
          setDriverData(prev => ({
            ...prev,
            vehicle: {
              ...prev.vehicle,
              rcImage: {
                ...prev.vehicle.rcImage,
                back: result
              }
            }
          }));
        } else if (field === 'carFrontImage') {
          setDriverData(prev => ({
            ...prev,
            vehicle: {
              ...prev.vehicle,
              carImage: {
                ...prev.vehicle.carImage,
                front: result
              }
            }
          }));
        } else if (field === 'carBackImage') {
          setDriverData(prev => ({
            ...prev,
            vehicle: {
              ...prev.vehicle,
              carImage: {
                ...prev.vehicle.carImage,
                back: result
              }
            }
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = (field: keyof typeof fileInputRefs) => {
    fileInputRefs[field].current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDriverData(prev => ({
      ...prev,
      vehicle: {
        ...prev.vehicle,
        [name]: value
      }
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setDriverData(prev => ({
      ...prev,
      vehicle: {
        ...prev.vehicle,
        [name]: value
      }
    }));
  };

  const handleSubmit = async () => {
    if (
      !driverData.vehicle.rcNo ||
      !driverData.vehicle.registeredDate ||
      !driverData.vehicle.category ||
      !driverData.vehicle.carType ||
      !driverData.vehicle.city ||
      !driverData.vehicle.seat ||
      !driverData.vehicle.rcImage.front ||
      !driverData.vehicle.rcImage.back ||
      !driverData.vehicle.carImage.front ||
      !driverData.vehicle.carImage.back
    ) {
      alert('Please fill all fields and upload all required images');
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare FormData for file upload
      const formData = new FormData();
      formData.append('phone', driverData.phone);
      formData.append('rcNo', driverData.vehicle.rcNo);
      formData.append('registeredDate', driverData.vehicle.registeredDate);
      formData.append('category', driverData.vehicle.category);
      formData.append('carType', driverData.vehicle.carType);
      formData.append('city', driverData.vehicle.city);
      formData.append('seat', driverData.vehicle.seat);

      // Convert data URLs to Blob objects for upload
      const dataUrlToBlob = async (dataUrl: string, originalName?: string) => {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const filename = generateRandomFilename(originalName);
        return { blob, filename };
      };

      // Add files to FormData with unique filenames
      const rcFront = await dataUrlToBlob(driverData.vehicle.rcImage.front, 'rc-front.jpg');
      formData.append('vehicleImages', rcFront.blob, rcFront.filename);

      const rcBack = await dataUrlToBlob(driverData.vehicle.rcImage.back, 'rc-back.jpg');
      formData.append('vehicleImages', rcBack.blob, rcBack.filename);

      const carFront = await dataUrlToBlob(driverData.vehicle.carImage.front, 'car-front.jpg');
      formData.append('vehicleImages', carFront.blob, carFront.filename);

      const carBack = await dataUrlToBlob(driverData.vehicle.carImage.back, 'car-back.jpg');
      formData.append('vehicleImages', carBack.blob, carBack.filename);

      // Hit the API endpoint
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/updateVehicleClient`, {
        method: 'PUT',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update vehicle information');
      }

      const result = await response.json();

      // Update local storage with the new vehicle data
      const savedData = JSON.parse(localStorage.getItem('driverFormData') || '{}');
      localStorage.setItem('driverFormData', JSON.stringify({
        ...savedData,
        vehicle: driverData.vehicle
      }));

     onComplete();

    } catch (error: any) {
      console.error('Error saving vehicle:', error);
      alert(error.message || 'Failed to save vehicle. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-black">
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-full ${completed ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'}`}>
          <Truck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-semibold text-2xl text-black">Vehicle Information</h2>
          <p className="text-gray-700">Add your vehicle details</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-black">Vehicle RC Number*</Label>
          <Input
            name="rcNo"
            value={driverData.vehicle.rcNo}
            onChange={handleInputChange}
            className="bg-gray-100 text-black border-gray-400 focus:border-black"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-black">Registered Date*</Label>
            <Input
              type="date"
              name="registeredDate"
              value={driverData.vehicle.registeredDate}
              onChange={handleInputChange}
              className="bg-gray-100 text-black border-gray-400 focus:border-black"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="text-black">City*</Label>
            <Input
              name="city"
              value={driverData.vehicle.city}
              onChange={handleInputChange}
              className="bg-gray-100 text-black border-gray-400 focus:border-black"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label className="text-black">Fuel Category*</Label>
            <Select
              value={driverData.vehicle.category}
              onValueChange={(value) => handleSelectChange("category", value)}
            >
              <SelectTrigger className="bg-gray-100 text-black border-gray-400 focus:border-black">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option.toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-black">Car Type*</Label>
            <Select
              value={driverData.vehicle.carType}
              onValueChange={(value) => handleSelectChange("carType", value)}
            >
              <SelectTrigger className="bg-gray-100 text-black border-gray-400 focus:border-black">
                <SelectValue placeholder="Select car type" />
              </SelectTrigger>
              <SelectContent>
                {carTypeOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-black">Seat Capacity*</Label>
            <Select
              value={driverData.vehicle.seat}
              onValueChange={(value) => handleSelectChange("seat", value)}
            >
              <SelectTrigger className="bg-gray-100 text-black border-gray-400 focus:border-black">
                <SelectValue placeholder="Select seat capacity" />
              </SelectTrigger>
              <SelectContent>
                {seatOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* RC Images Upload */}
        <div className="space-y-4">
          <h4 className="font-medium text-black">RC Document Images</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-black">RC Front Side*</Label>
              <input
                type="file"
                ref={fileInputRefs.rcFrontImage}
                onChange={(e) => handleFileChange(e, 'rcFrontImage')}
                accept="image/*"
                className="hidden"
              />
              <div
                className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
                onClick={() => triggerFileInput('rcFrontImage')}
              >
                {previewImages.rcFrontImage || driverData.vehicle.rcImage.front ? (
                  <img
                    src={previewImages.rcFrontImage || driverData.vehicle.rcImage.front}
                    alt="RC Front Preview"
                    className="h-32 object-contain mb-2"
                  />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-600 mb-2" />
                    <p className="text-sm text-gray-700">Click to upload RC front image</p>
                  </>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-black">RC Back Side*</Label>
              <input
                type="file"
                ref={fileInputRefs.rcBackImage}
                onChange={(e) => handleFileChange(e, 'rcBackImage')}
                accept="image/*"
                className="hidden"
              />
              <div
                className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
                onClick={() => triggerFileInput('rcBackImage')}
              >
                {previewImages.rcBackImage || driverData.vehicle.rcImage.back ? (
                  <img
                    src={previewImages.rcBackImage || driverData.vehicle.rcImage.back}
                    alt="RC Back Preview"
                    className="h-32 object-contain mb-2"
                  />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-600 mb-2" />
                    <p className="text-sm text-gray-700">Click to upload RC back image</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Car Images Upload */}
        <div className="space-y-4">
          <h4 className="font-medium text-black">Car Images</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-black">Front View*</Label>
              <input
                type="file"
                ref={fileInputRefs.carFrontImage}
                onChange={(e) => handleFileChange(e, 'carFrontImage')}
                accept="image/*"
                className="hidden"
              />
              <div
                className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
                onClick={() => triggerFileInput('carFrontImage')}
              >
                {previewImages.carFrontImage || driverData.vehicle.carImage.front ? (
                  <img
                    src={previewImages.carFrontImage || driverData.vehicle.carImage.front}
                    alt="Car Front Preview"
                    className="h-32 object-contain mb-2"
                  />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-600 mb-2" />
                    <p className="text-sm text-gray-700">Click to upload front view</p>
                  </>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-black">Back View*</Label>
              <input
                type="file"
                ref={fileInputRefs.carBackImage}
                onChange={(e) => handleFileChange(e, 'carBackImage')}
                accept="image/*"
                className="hidden"
              />
              <div
                className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
                onClick={() => triggerFileInput('carBackImage')}
              >
                {previewImages.carBackImage || driverData.vehicle.carImage.back ? (
                  <img
                    src={previewImages.carBackImage || driverData.vehicle.carImage.back}
                    alt="Car Back Preview"
                    className="h-32 object-contain mb-2"
                  />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-600 mb-2" />
                    <p className="text-sm text-gray-700">Click to upload back view</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <Button
            className="w-full py-6 text-lg bg-blue-600 hover:bg-blue-700 text-white"
            onClick={handleSubmit}
            disabled={
              isSubmitting ||
              !driverData.vehicle.rcNo ||
              !driverData.vehicle.registeredDate ||
              !driverData.vehicle.category ||
              !driverData.vehicle.carType ||
              !driverData.vehicle.city ||
              !driverData.vehicle.seat ||
              !driverData.vehicle.rcImage.front ||
              !driverData.vehicle.rcImage.back ||
              !driverData.vehicle.carImage.front ||
              !driverData.vehicle.carImage.back
            }
          >
            {isSubmitting ? (
              'Submitting...'
            ) : completed ? (
              <>
                Update Vehicle Information
                <CheckCircle2 className="w-5 h-5 ml-2" />
              </>
            ) : (
              <>
                Complete Vehicle Setup
                <ChevronRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FleetsSection;
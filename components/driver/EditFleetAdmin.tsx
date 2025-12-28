"use client"
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ChevronRight, Truck, Upload, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "react-hot-toast";

interface FleetEditSectionProps {
  id: string;

}

const FleetEditSection = ({ id }: FleetEditSectionProps) => {
  const [driverData, setDriverData] = useState({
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
    },
    verified: "pending",
    verificationStage: "pending"
  });

  const [previewImages, setPreviewImages] = useState({
    rcFrontImage: '',
    rcBackImage: '',
    carFrontImage: '',
    carBackImage: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState("");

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
  const verificationOptions = ["pending", "accepted", "rejected"];

  // Fetch driver data
  useEffect(() => {
    const fetchDriverData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getDriverById/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch driver data');
        }
        const data = await response.json();
        setDriverData({
          vehicle: data.driver.vehicle || {
            rcNo: "",
            registeredDate: "",
            category: "",
            carType: "",
            city: "",
            seat: "",
            rcImage: { front: "", back: "" },
            carImage: { front: "", back: "" }
          },
          verified: data.driver.verified || "pending",
          verificationStage: data.driver.verificationStage || "pending"
        });
        setVerificationStatus(data.driver.verified || "pending");
      } catch (error) {
        console.error('Error fetching driver data:', error);
        toast.error("Failed to load driver data");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchDriverData();
    }
  }, [id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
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
    if (name === 'verified') {
      setVerificationStatus(value);
    } else {
      setDriverData(prev => ({
        ...prev,
        vehicle: {
          ...prev.vehicle,
          [name]: value
        }
      }));
    }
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
      toast.error('Please fill all fields and upload all required images');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/updateVehicle/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vehicle: driverData.vehicle,
          verified: verificationStatus
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update vehicle information');
      }

      const result = await response.json();
      toast.success('Vehicle information updated successfully');
      
   

    } catch (error: any) {
      console.error('Error saving vehicle:', error);
      toast.error(error.message || 'Failed to save vehicle. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6 text-black">
      <div className="flex items-center space-x-4">

        <div>
          <h2 className="font-semibold text-2xl text-black">Pilot Vehicle </h2>
          <p className="text-gray-700">Update vehicle details and verification status</p>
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
                id="rcFrontImage"
                onChange={(e) => handleFileChange(e, 'rcFrontImage')}
                accept="image/*"
                className="hidden"
              />
              <label
                htmlFor="rcFrontImage"
                className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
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
              </label>
            </div>
            <div className="space-y-2">
              <Label className="text-black">RC Back Side*</Label>
              <input
                type="file"
                id="rcBackImage"
                onChange={(e) => handleFileChange(e, 'rcBackImage')}
                accept="image/*"
                className="hidden"
              />
              <label
                htmlFor="rcBackImage"
                className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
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
              </label>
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
                id="carFrontImage"
                onChange={(e) => handleFileChange(e, 'carFrontImage')}
                accept="image/*"
                className="hidden"
              />
              <label
                htmlFor="carFrontImage"
                className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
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
              </label>
            </div>
            <div className="space-y-2">
              <Label className="text-black">Back View*</Label>
              <input
                type="file"
                id="carBackImage"
                onChange={(e) => handleFileChange(e, 'carBackImage')}
                accept="image/*"
                className="hidden"
              />
              <label
                htmlFor="carBackImage"
                className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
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
              </label>
            </div>
          </div>
        </div>

        {/* Verification Status */}
        <div className="space-y-2">
          <Label className="text-black">Verification Status</Label>
          <Select
            value={verificationStatus}
            onValueChange={(value) => handleSelectChange("verified", value)}
          >
            <SelectTrigger className="bg-gray-100 text-black border-gray-400 focus:border-black">
              <SelectValue placeholder="Select verification status" />
            </SelectTrigger>
            <SelectContent>
              {verificationOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="pt-4 flex justify-end space-x-4">
          <Button
            variant="outline"
            className="py-6 text-lg"
            onClick={() => window.location.reload()}
          >
            Cancel
          </Button>
          <Button
            className="py-6 text-lg bg-blue-600 hover:bg-blue-700 text-white"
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
              'Saving...'
            ) : (
              <>
                Save Changes
                <CheckCircle2 className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FleetEditSection;
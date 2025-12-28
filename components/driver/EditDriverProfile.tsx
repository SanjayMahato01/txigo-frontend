"use client"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, ChevronRight, User } from "lucide-react";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";


interface ProfileData {
  name: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  address: string;
  pinCode: string;
  state: string;
  gender: string;
  city: string;


  referCode: string;
}

const EditDriver = ({ id }: { id: string }) => {
  const [formData, setFormData] = useState<ProfileData>({
    name: '',
    phone: '',
    email: '',
    dateOfBirth: '',
    address: '',
    pinCode: '',
    state: '',
    gender: '',
    city: '',
    referCode: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [age, setAge] = useState<number | null>(null);


  // Calculate age from DOB
  useEffect(() => {
    if (formData.dateOfBirth) {
      const birthDate = new Date(formData.dateOfBirth);
      const today = new Date();
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        calculatedAge--;
      }
      
      setAge(calculatedAge);
    } else {
      setAge(null);
    }
  }, [formData.dateOfBirth]);

  // Fetch driver data by ID
  useEffect(() => {
    const fetchDriverData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getDriverById/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch driver data');
        }
        const data = await response.json();
        setFormData(data.driver);
      } catch (error) {
        console.error('Error fetching driver data:', error);
        toast.error( "Failed to load driver data");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchDriverData();
    }
  }, [id, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/updateProfileById/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to update driver');
      }

      toast.success("Driver profile updated successfully");
    } catch (error) {
      console.error('Update error:', error);
      toast.error("Failed to update driver profile");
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
          <h2 className="font-semibold text-2xl text-black">Pilot Details</h2>
        
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <div className="space-y-4">
          <h3 className="font-medium text-lg text-black">Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-black">Full Name</Label>
              <Input 
                id="name" 
                value={formData.name}
                onChange={handleChange}
                className="bg-white text-black border-gray-400 focus:border-black"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-black">Phone Number</Label>
              <Input 
                id="phone" 
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className="bg-white text-black border-gray-400 focus:border-black"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-black">Email</Label>
              <Input 
                id="email" 
                type="email" 
                value={formData.email}
                onChange={handleChange}
                className="bg-white text-black border-gray-400 focus:border-black"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-black">Date of Birth</Label>
              <div className="flex items-center gap-2">
                <Input 
                  id="dateOfBirth" 
                  type="date" 
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className="bg-white text-black border-gray-400 focus:border-black flex-1"
                />
                {age !== null && (
                  <div className="bg-gray-100 px-3 py-2 rounded-md text-sm">
                    Age: {age}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-black">Gender</Label>
              <Select
                value={formData.gender}
                onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
              >
                <SelectTrigger className="bg-white text-black border-gray-400 focus:border-black">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent className="bg-white text-black border-gray-400">
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>
       
            <div className="space-y-2">
              <Label className="text-black">Referral Code</Label>
              <Input 
                id="referCode" 
                value={formData.referCode}
                onChange={handleChange}
                className="bg-white text-black border-gray-400 focus:border-black"
                readOnly
              />
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="space-y-4">
          <h3 className="font-medium text-lg text-black">Address Information</h3>
          <div className="space-y-2">
            <Label className="text-black">Full Address</Label>
            <Input 
              id="address" 
              value={formData.address}
              onChange={handleChange}
              className="bg-white text-black border-gray-400 focus:border-black"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-black">City</Label>
              <Input 
                id="city" 
                value={formData.city}
                onChange={handleChange}
                className="bg-white text-black border-gray-400 focus:border-black"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-black">Pincode</Label>
              <Input 
                id="pinCode" 
                value={formData.pinCode}
                onChange={handleChange}
                className="bg-white text-black border-gray-400 focus:border-black"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-black">State</Label>
              <Select
                value={formData.state}
                onValueChange={(value) => setFormData(prev => ({ ...prev, state: value }))}
              >
                <SelectTrigger className="bg-white text-black border-gray-400 focus:border-black">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent className="bg-white text-black border-gray-400">
                  <SelectItem value="delhi">Delhi</SelectItem>
                  <SelectItem value="Uttar Pradesh">Uttar Pradesh</SelectItem>
                  <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                  <SelectItem value="Karnataka">Karnataka</SelectItem>
                  <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                  <SelectItem value="Gujarat">Gujarat</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-4">
          <Button 
            type="button" 
            variant="outline"
            className="py-6 text-lg"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            className="py-6 text-lg bg-blue-600 hover:bg-blue-700 text-white"
            disabled={isSubmitting}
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
      </form>
    </div>
  );
};

export default EditDriver;
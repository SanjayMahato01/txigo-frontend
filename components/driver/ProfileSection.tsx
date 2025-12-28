"use client"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, ChevronRight, User } from "lucide-react";
import { useState, useEffect } from "react";

interface ProfileSectionProps {
  completed: boolean;
  onComplete: () => void;
}

interface ProfileData {
  name: string;
  phone: string;
  email: string;
  dob: string;
  address: string;
  pincode: string;
  state: string;
  gender: string;
}

interface DriverData {
  _id: string;
  name: string;
  phone: string;
  city: string;
  verified: boolean;
  verificationStage: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  referCode: string;
  gender?: string;
}

const ProfileSection = ({ completed, onComplete }: ProfileSectionProps) => {
  const [formData, setFormData] = useState<ProfileData>({
    name: '',
    phone: '',
    email: '',
    dob: '',
    address: '',
    pincode: '',
    state: '',
    gender: ''
  });

  const [driverData, setDriverData] = useState<DriverData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [age, setAge] = useState<number | null>(null);

  // Calculate age from DOB
  useEffect(() => {
    if (formData.dob) {
      const birthDate = new Date(formData.dob);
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
  }, [formData.dob]);

  // Load saved data from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedDriverData = localStorage.getItem('driverFormData');
      if (savedDriverData) {
        const parsedData = JSON.parse(savedDriverData);
        setDriverData(parsedData);
        
        setFormData(prev => ({
          ...prev,
          name: parsedData.name || '',
          phone: parsedData.phone || '',
          city: parsedData.city || '',
          gender: parsedData.gender || ''
        }));
      }

      const savedProfileData = localStorage.getItem('driverProfileData');
      if (savedProfileData) {
        setFormData(prev => ({
          ...prev,
          ...JSON.parse(savedProfileData)
        }));
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Save to localStorage
      localStorage.setItem('driverProfileData', JSON.stringify(formData));

      // Prepare API request data
      const requestData = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        dateOfBirth: formData.dob,
        address: formData.address,
        pinCode: formData.pincode,
        state: formData.state,
        city: driverData?.city || '',
        gender: formData.gender,
        age: age // Include age in the request data
      };

      // Send to backend API
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/updateProfile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      const result = await response.json();
      
      // Update local storage with any returned data
      if (result.driverId) {
        localStorage.setItem('driverId', result.driverId);
      }

      // Mark as complete
      onComplete();

    } catch (error) {
      console.error('Profile update error:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-black">
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-full ${completed ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'}`}>
          <User className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-semibold text-2xl text-black">Profile Information</h2>
          <p className="text-gray-700">Complete your personal details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <div className="space-y-4">
          <h3 className="font-medium text-lg text-black">Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-black">Full Name*</Label>
              <Input 
                id="name" 
                value={formData.name}
                onChange={handleChange}
                className="bg-gray-100 text-black border-gray-400 focus:border-black"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-black">Phone Number</Label>
              <Input 
                id="phone" 
                type="tel"
                value={formData.phone}
                readOnly
                className="bg-gray-200 text-black border-gray-400"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-black">Email*</Label>
              <Input 
                id="email" 
                type="email" 
                value={formData.email}
                onChange={handleChange}
                className="bg-gray-100 text-black border-gray-400 focus:border-black"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-black">Date of Birth*</Label>
              <div className="flex items-center gap-2">
                <Input 
                  id="dob" 
                  type="date" 
                  value={formData.dob}
                  onChange={handleChange}
                  className="bg-gray-100 text-black border-gray-400 focus:border-black flex-1"
                  required
                />
                {age !== null && (
                  <div className="bg-gray-100 px-3 py-2 rounded-md text-sm">
                    Age: {age}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-black">Gender*</Label>
              <Select
                value={formData.gender}
                onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
                required
              >
                <SelectTrigger className="bg-gray-100 text-black border-gray-400 focus:border-black">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent className="bg-white text-black border-gray-400">
                  <SelectItem value="male" className="hover:bg-gray-200">Male</SelectItem>
                  <SelectItem value="female" className="hover:bg-gray-200">Female</SelectItem>
                  <SelectItem value="other" className="hover:bg-gray-200">Other</SelectItem>
                  <SelectItem value="prefer-not-to-say" className="hover:bg-gray-200">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="space-y-4">
          <h3 className="font-medium text-lg text-black">Address Information</h3>
          <div className="space-y-2">
            <Label className="text-black">Full Address*</Label>
            <Input 
              id="address" 
              value={formData.address}
              onChange={handleChange}
              className="bg-gray-100 text-black border-gray-400 focus:border-black"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-black">Pincode*</Label>
              <Input 
                id="pincode" 
                value={formData.pincode}
                onChange={handleChange}
                className="bg-gray-100 text-black border-gray-400 focus:border-black"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-black">State*</Label>
              <Select
                value={formData.state}
                onValueChange={(value) => setFormData(prev => ({ ...prev, state: value }))}
                required
              >
                <SelectTrigger className="bg-gray-100 text-black border-gray-400 focus:border-black">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent className="bg-white text-black border-gray-400">
                  <SelectItem value="delhi" className="hover:bg-gray-200">Delhi</SelectItem>
                  <SelectItem value="Uttar Pradesh" className="hover:bg-gray-200">Uttar Pradesh</SelectItem>
                  <SelectItem value="Maharashtra" className="hover:bg-gray-200">Maharashtra</SelectItem>
                  <SelectItem value="Karnataka" className="hover:bg-gray-200">Karnataka</SelectItem>
                  <SelectItem value="Tamil Nadu" className="hover:bg-gray-200">Tamil Nadu</SelectItem>
                  <SelectItem value="Gujarat" className="hover:bg-gray-200">Gujarat</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <Button 
            type="submit" 
            className="w-full py-6 text-lg bg-blue-600 hover:bg-blue-700 text-white"
            disabled={isSubmitting || !formData.name || !formData.email || !formData.dob || 
                      !formData.address || !formData.pincode || !formData.state || !formData.gender}
          >
            {isSubmitting ? (
              'Processing...'
            ) : completed ? (
              <>
                Update Profile
                <CheckCircle2 className="w-5 h-5 ml-2" />
              </>
            ) : (
              <>
                Complete Profile
                <ChevronRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ProfileSection;
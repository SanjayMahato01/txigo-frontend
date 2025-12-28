"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import toast, { Toaster } from 'react-hot-toast';

interface Vendor {
  _id: string;
  email: string;
  fullName?: string;
  BusinessName?: string;
  city?: string;
}

interface Driver {
  _id: string;
  driverEmail: string;
  driverName: string;
  driverVendor?: {
    _id: string;
    email: string;
  };
}

const SendNotification = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    recipientType: 'vendor',
    vendorId: '',
    driverId: '',
    manualEmail: '',
    subject: '',
    message: '',
    attachment: null as File | null,
    cityFilter: ''
  });
  const [errors, setErrors] = useState({
    recipientType: '',
    vendorId: '',
    driverId: '',
    manualEmail: '',
    subject: '',
    message: ''
  });
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vendorsRes, driversRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getAll`),
          fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/getAll`)
        ]);

        if (!vendorsRes.ok || !driversRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const vendorsData = await vendorsRes.json();
        const driversData = await driversRes.json();

        setVendors(vendorsData.data);
        setFilteredVendors(vendorsData.data);
        setDrivers(driversData.data);
      
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to fetch vendors and drivers');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (formData.cityFilter) {
      const filtered = vendors.filter(vendor => 
        vendor.city?.toLowerCase().includes(formData.cityFilter.toLowerCase())
      );
      setFilteredVendors(filtered);
    } else {
      setFilteredVendors(vendors);
    }
  }, [formData.cityFilter, vendors]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user types
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user selects
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFormData(prev => ({
        ...prev,
        attachment: e.target.files![0]
      }));
      toast.success('File selected');
    }
  };

  const validateForm = () => {
    const newErrors = {
      recipientType: '',
      vendorId: '',
      driverId: '',
      manualEmail: '',
      subject: '',
      message: ''
    };

    let isValid = true;

    if (!formData.recipientType) {
      newErrors.recipientType = 'Recipient type is required';
      isValid = false;
      toast.error('Please select recipient type');
    }

    if (formData.recipientType === 'vendor' && !formData.vendorId) {
      newErrors.vendorId = 'Vendor selection is required';
      isValid = false;
      toast.error('Please select a vendor');
    }

    if (formData.recipientType === 'driver' && !formData.driverId) {
      newErrors.driverId = 'Driver selection is required';
      isValid = false;
      toast.error('Please select a driver');
    }

    if (formData.recipientType === 'manual') {
      if (!formData.manualEmail) {
        newErrors.manualEmail = 'Email is required';
        isValid = false;
        toast.error('Email is required');
      } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.manualEmail)) {
        newErrors.manualEmail = 'Invalid email address';
        isValid = false;
        toast.error('Please enter a valid email');
      }
    }

    if (!formData.subject) {
      newErrors.subject = 'Subject is required';
      isValid = false;
      toast.error('Subject is required');
    }

    if (!formData.message) {
      newErrors.message = 'Message is required';
      isValid = false;
      toast.error('Message is required');
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSending(true);
    const toastId = toast.loading('Sending email...');

    try {
      const formDataToSend = new FormData();
      
      // Determine recipient email
      let recipientEmail = '';
      if (formData.recipientType === 'vendor') {
        const vendor = vendors.find(v => v._id === formData.vendorId);
        recipientEmail = vendor?.email || '';
      } else if (formData.recipientType === 'driver') {
        const driver = drivers.find(d => d._id === formData.driverId);
        recipientEmail = driver?.driverEmail || '';
      } else {
        recipientEmail = formData.manualEmail;
      }

      if (!recipientEmail) {
        throw new Error('Recipient email is required');
      }

      formDataToSend.append('to', recipientEmail);
      formDataToSend.append('subject', formData.subject);
      formDataToSend.append('message', formData.message);
      
      if (formData.attachment) {
        formDataToSend.append('attachment', formData.attachment);
      }

      const response = await fetch('/api/sendNotification', {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error('Failed to send email');
      }

      toast.success('Email sent successfully', { id: toastId });
      
      // Reset form
      setFormData({
        recipientType: 'vendor',
        vendorId: '',
        driverId: '',
        manualEmail: '',
        subject: '',
        message: '',
        attachment: null,
        cityFilter: ''
      });
    } catch (error) {
      console.error('Error sending email:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to send email', { id: toastId });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <Toaster />
      <Card>
        <CardHeader>
          <CardTitle>Send Notification</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="recipientType">Recipient Type</Label>
              <Select
                value={formData.recipientType}
                onValueChange={(value) => handleSelectChange('recipientType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select recipient type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vendor">Vendor</SelectItem>
                  <SelectItem value="driver">Driver</SelectItem>
                  <SelectItem value="manual">Manual Email</SelectItem>
                </SelectContent>
              </Select>
              {errors.recipientType && (
                <p className="text-sm text-red-500">{errors.recipientType}</p>
              )}
            </div>

            {formData.recipientType === 'vendor' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="cityFilter">Filter by City (optional)</Label>
                  <Input
                    id="cityFilter"
                    name="cityFilter"
                    value={formData.cityFilter}
                    onChange={handleChange}
                    placeholder="Enter city name to filter vendors"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="vendorId">Select Vendor</Label>
                  <Select
                    value={formData.vendorId}
                    onValueChange={(value) => handleSelectChange('vendorId', value)}
                    disabled={filteredVendors.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={
                        filteredVendors.length === 0 
                          ? "No vendors found" 
                          : "Select a vendor"
                      } />
                    </SelectTrigger>
                    {filteredVendors.length > 0 && (
                      <SelectContent>
                        {filteredVendors.map((vendor) => (
                          <SelectItem key={vendor._id} value={vendor._id}>
                            {vendor.fullName || vendor.BusinessName} {vendor.city && `(${vendor.city})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    )}
                  </Select>
                  {errors.vendorId && (
                    <p className="text-sm text-red-500">{errors.vendorId}</p>
                  )}
                  {filteredVendors.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No vendors match your filter criteria
                    </p>
                  )}
                </div>
              </>
            )}

            {formData.recipientType === 'driver' && (
              <div className="space-y-2">
                <Label htmlFor="driverId">Select Driver</Label>
                <Select
                  value={formData.driverId}
                  onValueChange={(value) => handleSelectChange('driverId', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a driver" />
                  </SelectTrigger>
                  <SelectContent>
                    {drivers.map((driver) => (
                      <SelectItem key={driver._id} value={driver._id}>
                        {driver.driverName} ({driver.driverEmail})
                        {driver.driverVendor && ` - Vendor: ${driver.driverVendor.email}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.driverId && (
                  <p className="text-sm text-red-500">{errors.driverId}</p>
                )}
              </div>
            )}

            {formData.recipientType === 'manual' && (
              <div className="space-y-2">
                <Label htmlFor="manualEmail">Email Address</Label>
                <Input
                  id="manualEmail"
                  name="manualEmail"
                  type="email"
                  value={formData.manualEmail}
                  onChange={handleChange}
                  placeholder="Enter email address"
                />
                {errors.manualEmail && (
                  <p className="text-sm text-red-500">{errors.manualEmail}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Email subject"
              />
              {errors.subject && (
                <p className="text-sm text-red-500">{errors.subject}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Your message"
                rows={6}
              />
              {errors.message && (
                <p className="text-sm text-red-500">{errors.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="attachment">Attachment (optional)</Label>
              <Input
                id="attachment"
                type="file"
                onChange={handleFileChange}
              />
            </div>

            <Button type="submit" disabled={isSending}>
              {isSending ? 'Sending...' : 'Send Email'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default SendNotification;
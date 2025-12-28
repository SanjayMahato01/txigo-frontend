'use client'

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import Link from 'next/link';

export default function AdminTempoTravellerCab() {
  const [formData, setFormData] = useState({
    title: '',
    cityName: '',
    price: '',
    zone: 'east',
    addToSitemap: false
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      addToSitemap: checked
    }));
  };

  const handleZoneChange = (value: string) => {
    setFormData(prev => ({ ...prev, zone: value }));
  };

  // Helper function to format city names for URLs
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      // Validate that title is provided
      if (!formData.title.trim()) {
        throw new Error('Title is required');
      }

      // 1. Submit cab data
      const cabResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/oneWayCabs/add-city`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          cityName: formData.cityName, // Still keep cityName in the cab data if needed
          price: formData.price,
          zone: formData.zone
        }),
      });

      if (!cabResponse.ok) {
        const errorData = await cabResponse.json();
        throw new Error(errorData.message || 'Failed to add cab');
      }

      let sitemapSuccess = false;

      // 2. If checkbox is checked, submit to sitemap
      if (formData.addToSitemap) {
        const formattedTitle = formatCityNameForUrl(formData.title);

        const sitemapResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/xmlPage/add`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            pageName: 'tempoTravellerCab',
            url: `https://www.txigo.com//tempo-travellers/${formattedTitle}`,
            cityTitle: formData.title // Use the title as the human-readable version
          }),
        });

        if (!sitemapResponse.ok) {
          const errorData = await sitemapResponse.json();
          throw new Error(errorData.message || 'Cab added but failed to update sitemap');
        }

        sitemapSuccess = true;
      }

      // Success handling
      setSuccessMessage(
        formData.addToSitemap && sitemapSuccess
          ? `Cab "${formData.title}" added successfully and added to sitemap!`
          : `Cab "${formData.title}" added successfully!`
      );

      // Reset form
      setFormData({
        title: '',
        cityName: '',
        price: '',
        zone: 'east',
        addToSitemap: false
      });

    } catch (error: any) {
      console.error('Submission error:', error);
      setErrorMessage(error.message || 'An error occurred while submitting');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper function to format titles for URLs
  const formatCityNameForUrl = (title: string) => {
    return title.toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Add New Tempo Traveller</h1>
        <Button
          variant="outline"
          className="text-sm"
        >
          <Link href="/admin/tempoTravellerCab/changeContent">Change Content</Link>
         
        </Button>
      </div>
      {successMessage && (
        <div className="mb-4 p-4 bg-green-100 text-green-700 rounded-md">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label htmlFor="cityName">City Name</Label>
          <Input
            type="text"
            id="cityName"
            name="cityName"
            value={formData.cityName}
            onChange={handleInputChange}
            placeholder="e.g., Mumbai to Pune"
            className={cn("mt-1 w-full")}
            required
          />
          <p className="text-sm text-gray-500 mt-1">
            Will be converted to URL format: mumbai-to-pune
          </p>
        </div>

        <div>
          <Label htmlFor="title">Cab Title</Label>
          <Input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="e.g., Premium AC Sedan"
            className={cn("mt-1 w-full")}
            required
          />
        </div>

        <div>
          <Label htmlFor="price">Price (₹)</Label>
          <Input
            type="number"
            id="price"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            placeholder="e.g., 2500"
            className={cn("mt-1 w-full")}
            required
          />
        </div>

        <div>
          <Label htmlFor="zone">Zone</Label>
          <Select onValueChange={handleZoneChange} value={formData.zone}>
            <SelectTrigger className={cn("mt-1 w-full")}>
              <SelectValue placeholder="Select a zone" />
            </SelectTrigger>
            <SelectContent>
              {['east', 'west', 'south', 'north', 'central'].map((zone) => (
                <SelectItem key={zone} value={zone}>
                  {zone.charAt(0).toUpperCase() + zone.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="addToSitemap"
            checked={formData.addToSitemap}
            onCheckedChange={handleCheckboxChange}
          />
          <Label htmlFor="addToSitemap">
            Add to XML Sitemap
          </Label>
        </div>
        <div className="text-sm text-gray-500">
          When checked, this will create a sitemap entry for: /booktempoTravellerCab/{formData.cityName ? formatCityNameForUrl(formData.cityName) : 'city-name'}
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </span>
          ) : (
            'Add Tempo Traveller'
          )}
        </Button>
      </form>
    </div>
  );
}
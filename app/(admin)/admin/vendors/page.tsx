'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Eye } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';

type Vendor = {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  BusinessName: string;
  isVerified: boolean;
  username?: string;
  plan?: {
    isActive: boolean;
    planId: string;
    purchasedAt: string;
    expiresAt: string;
  };
  // Additional fields from your API response
  AadharNumber?: string;
  BusinessAddress?: string;
  PanNumber?: string;
  city?: string;
  gstNumber?: string;
  pinCode?: string;
  state?: string;
  tradeLicense?: string;
  createdAt?: string;
  updatedAt?: string;
};

export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVendors = async () => {
   
    try {
    
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getAll`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const data = await response.json();
      setVendors(data.data);   
    } catch (error) {
      console.error('Error fetching vendors:', error);
      toast.error(error instanceof Error ? error.message : "Failed to load vendors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  return (
    <Card className="mt-4">
      <CardContent className="overflow-x-auto p-4">
        <h2 className="text-2xl font-semibold mb-4">Vendors</h2>
        
        {loading ? (
          <div className="flex justify-center items-center p-4">
            <p>Loading vendors...</p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Business</TableHead>
                  <TableHead>Verified</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendors.map((vendor) => (
                  <TableRow key={vendor._id}>
                    <TableCell>{vendor.fullName || '-'}</TableCell>
                    <TableCell>{vendor.email}</TableCell>
                    <TableCell>{vendor.phone}</TableCell>
                    <TableCell>{vendor.BusinessName || '-'}</TableCell>
                    <TableCell>{vendor.isVerified ? 'Yes' : 'No'}</TableCell>
                    <TableCell>
                      <Link href={`/admin/vendors/${vendor._id}`}>
                        <Button variant="ghost" size="icon">
                          <Eye className="h-5 w-5" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {vendors.length === 0 && (
              <p className="text-center text-gray-500 mt-4">No vendors found.</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Driver {
  _id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  carType: string;
  verified: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  documents: {
    dlNo: string;
    dlImage: {
      front: string;
      back: string;
    };
    aadharNo: string;
    aadharImage: {
      front: string;
      back: string;
    };
    panNo: string;
    panImage: {
      front: string;
      back: string;
    };
  };
  vehicle: {
    rcNo: string;
    rcImage: {
      front: string;
      back: string;
    };
  };
}

export default function DriverDocumentVerification() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getAll`);
        const data = await res.json();
        setDrivers(data.drivers || []);
      } catch (error) {
        console.error('Error fetching drivers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDrivers();
  }, []);

  const filteredDrivers = drivers.filter(driver => {
  if (filter === 'all') return true;
  return driver.verified?.toLowerCase() === filter;
});


  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const istOffset = 330 * 60 * 1000;
    const istDate = new Date(date.getTime() + istOffset);
    
    const day = istDate.getUTCDate().toString().padStart(2, '0');
    const month = (istDate.getUTCMonth() + 1).toString().padStart(2, '0');
    const year = istDate.getUTCFullYear();
    
    let hours = istDate.getUTCHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours || 12;
    const minutes = istDate.getUTCMinutes().toString().padStart(2, '0');
    
    return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`;
  };

  const handleVerify = async (status: 'accepted' | 'rejected') => {
    if (!selectedDriver) return;
    
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          driverId: selectedDriver._id,
          status
        })
      });
      
      if (res.ok) {
        setDrivers(drivers.map(d => 
          d._id === selectedDriver._id ? {...d, verified: status} : d
        ));
        setSelectedDriver(null);
        setShowModal(false);
      } else {
        console.error('Failed to update verification status');
      }
    } catch (error) {
      console.error('Error updating verification status:', error);
    }
  };

  const openDriverModal = (driver: Driver) => {
    setSelectedDriver(driver);
    setShowModal(true);
  };

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Driver Document Verification</CardTitle>
          <CardDescription>Verify driver documents and approve/reject applications</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs 
            defaultValue="all" 
            onValueChange={(value) => setFilter(value as 'all' | 'pending' | 'accepted' | 'rejected')}
            className="mb-6"
          >
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="accepted">Accepted</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
          </Tabs>

          {loading ? (
            <div className="space-y-4 mt-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Location</TableHead>
                   
                    <TableHead>Registered On</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDrivers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        No drivers found with {filter} status
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDrivers.map((driver) => (
                      <TableRow key={driver._id}>
                        <TableCell className="font-medium">{driver.name}</TableCell>
                        <TableCell>
                          <div>{driver.phone}</div>
                          <div className="text-sm text-gray-600">{driver.email}</div>
                        </TableCell>
                        <TableCell>
                          {driver.city}, {driver.state}
                        </TableCell>
                 
                        <TableCell>
                          {formatDateTime(driver.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => openDriverModal(driver)}
                          >
                            View Documents
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Custom Modal using Tailwind */}
      {showModal && selectedDriver && (
        <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">{selectedDriver.name}'s Documents</h2>
                <button 
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <p>Status: <span className={`font-medium ${
                  selectedDriver.verified === 'accepted' ? 'text-green-600' :
                  selectedDriver.verified === 'rejected' ? 'text-red-600' :
                  'text-yellow-600'
                }`}>{selectedDriver.verified}</span></p>
                <p>Registered: {formatDateTime(selectedDriver.createdAt)}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Driving License */}
                <Card>
                  <CardHeader>
                    <CardTitle>Driving License</CardTitle>
                    <CardDescription>DL No: {selectedDriver.documents.dlNo || 'Not provided'}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <DocumentImage 
                      src={selectedDriver.documents.dlImage?.front} 
                      alt="DL Front" 
                    />
                    <DocumentImage 
                      src={selectedDriver.documents.dlImage?.back} 
                      alt="DL Back" 
                    />
                  </CardContent>
                </Card>

                {/* Aadhar Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Aadhar Card</CardTitle>
                    <CardDescription>Aadhar No: {selectedDriver.documents.aadharNo || 'Not provided'}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <DocumentImage 
                      src={selectedDriver.documents.aadharImage?.front} 
                      alt="Aadhar Front" 
                    />
                    <DocumentImage 
                      src={selectedDriver.documents.aadharImage?.back} 
                      alt="Aadhar Back" 
                    />
                  </CardContent>
                </Card>

                {/* PAN Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>PAN Card</CardTitle>
                    <CardDescription>PAN No: {selectedDriver.documents.panNo || 'Not provided'}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <DocumentImage 
                      src={selectedDriver.documents.panImage?.front} 
                      alt="PAN Front" 
                    />
                    <DocumentImage 
                      src={selectedDriver.documents.panImage?.back} 
                      alt="PAN Back" 
                    />
                  </CardContent>
                </Card>

                {/* RC */}
                <Card>
                  <CardHeader>
                    <CardTitle>Vehicle RC</CardTitle>
                    <CardDescription>RC No: {selectedDriver.vehicle.rcNo || 'Not provided'}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <DocumentImage 
                      src={selectedDriver.vehicle.rcImage?.front} 
                      alt="RC Front" 
                    />
                    <DocumentImage 
                      src={selectedDriver.vehicle.rcImage?.back} 
                      alt="RC Back" 
                    />
                  </CardContent>
                </Card>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                {selectedDriver.verified !== 'rejected' && (
                  <Button 
                    variant="destructive" 
                    onClick={() => handleVerify('rejected')}
                  >
                    Reject
                  </Button>
                )}
                {selectedDriver.verified !== 'accepted' && (
                  <Button 
                    onClick={() => handleVerify('accepted')}
                  >
                    Approve
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DocumentImage({ src, alt }: { src?: string; alt: string }) {
  if (!src) {
    return (
      <div className="border rounded-md p-4 flex items-center justify-center h-40 bg-gray-100">
        <span className="text-gray-500">Image not available</span>
      </div>
    );
  }

  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div 
        className="border rounded-md overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
        onClick={() => setIsOpen(true)}
      >
        <Image
          src={src}
          alt={alt}
          width={300}
          height={200}
          className="w-full h-40 object-contain bg-gray-100"
        />
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-[90vw] max-h-[90vh] overflow-auto">
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">{alt}</h3>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <Image
                src={src}
                alt={alt}
                width={800}
                height={600}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
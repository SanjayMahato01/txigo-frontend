"use client";

import VendorLayout from "@/components/vendor/vendorLayout";
import withVendorAuth from "@/components/vendor/withVendorAuth";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { format } from "date-fns";

interface MissedBroadcast {
  _id: string;
  bookingId: string;
  createdAt: string;
  pickupDate: string;
  orderType: string;
  carType: string;
  ridefare: string;
  dueAmount: string;
  broadcastStatus: string;
  // Add other fields as needed from your Order schema
}

// Pagination Component
const CustomPagination = ({ currentPage, totalPages, onPageChange }: any) => {
  return (
    <div className="flex justify-center items-center gap-2 mt-4">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Previous
      </Button>

      {[...Array(totalPages)].map((_, index) => (
        <Button
          key={index}
          variant={currentPage === index + 1 ? "default" : "outline"}
          size="sm"
          onClick={() => onPageChange(index + 1)}
        >
          {index + 1}
        </Button>
      ))}

      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next
      </Button>
    </div>
  );
};

async function fetchLoggedInVendor() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getLoggedInVendor`, {
      method: 'GET',
      credentials: 'include', 
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Not authenticated');
    }

    const data = await response.json();
    return data; // { vendorId: '...' }
  } catch (error) {
    console.error('Failed to fetch logged-in vendor:', error);
    return null;
  }
}

const BusinessAlert = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [missedBroadcasts, setMissedBroadcasts] = useState<MissedBroadcast[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pageSize = 5; // Show 5 alerts per page

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // First get the vendorId
        const vendorData = await fetchLoggedInVendor();
        if (!vendorData?.vendor._id) {
          throw new Error('Vendor not authenticated');
        }

        // Then fetch missed broadcasts
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/orders/missedBrodCastStatus/${vendorData.vendor._id}`
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch missed broadcasts');
        }

        const data = await response.json();
        if (data.success) {
          setMissedBroadcasts(data.data);
        } else {
          throw new Error(data.message || 'Failed to fetch data');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const totalPages = Math.ceil(missedBroadcasts.length / pageSize);

  const paginatedData = missedBroadcasts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  if (loading) {
    return (
      <VendorLayout>
        <div className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Business Alert</h2>
          <p>Loading...</p>
        </div>
      </VendorLayout>
    );
  }

  if (error) {
    return (
      <VendorLayout>
        <div className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Business Alert</h2>
          <p className="text-red-500">Error: {error}</p>
        </div>
      </VendorLayout>
    );
  }

  return (
    <VendorLayout>
      <div className="p-6">
        <h2 className="text-2xl font-semibold mb-4">Business Alert</h2>

        {missedBroadcasts.length === 0 ? (
          <p>No missed broadcasts found.</p>
        ) : (
          <>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking ID</TableHead>
                    <TableHead>Broadcast Date</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Trip Type</TableHead>
                    <TableHead>Car Type</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Due Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell>{item.bookingId}</TableCell>
                      <TableCell>
                        {format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm:ss')}
                      </TableCell>
                      <TableCell>
                        {format(new Date(item.pickupDate), 'yyyy-MM-dd')}
                      </TableCell>
                      <TableCell>{item.orderType}</TableCell>
                      <TableCell>{item.carType}</TableCell>
                      <TableCell>{item.ridefare}</TableCell>
                      <TableCell>{item.dueAmount || '0'}</TableCell>
                      <TableCell>{item.broadcastStatus}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {totalPages > 1 && (
              <CustomPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page: number) => setCurrentPage(page)}
              />
            )}
          </>
        )}
      </div>
    </VendorLayout>
  );
};

export default withVendorAuth(BusinessAlert);
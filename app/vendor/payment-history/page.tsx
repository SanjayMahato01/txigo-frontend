'use client'

import { useEffect, useState } from 'react'
import VendorLayout from "@/components/vendor/vendorLayout"
import withVendorAuth from "@/components/vendor/withVendorAuth"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fetchLoggedInVendor } from '@/actions'

type PaymentHistoryItem = {
  _id: string;
  reason: string;
  amount: number;
  createdAt: string;
};

function PaymentHistory() {
  const [history, setHistory] = useState<PaymentHistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [vendorId, setVendorId] = useState<string | null>(null)

  useEffect(() => {
    const getVendor = async () => {
      try {
        const data = await fetchLoggedInVendor();
        if (data?.vendor) {
          setVendorId(data.vendor._id);

        } else {
          console.warn("No vendor logged in");
        }
      } catch (error) {
        console.error('Error fetching vendor data:', error);
      }
    };

    getVendor();
  }, []);

  
useEffect(() => {
  if (!vendorId) return; // ✅ Prevent API call until vendorId is available

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/paymentHistory/payment-history/${vendorId}/commission`);
      const data = await res.json();

      if (data.success) {
        setHistory(data.data);
      } else {
        console.error("Failed to fetch history:", data.message);
      }
    } catch (error) {
      console.error("Error fetching payment history:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchHistory();
}, [vendorId]);


  return (
    <VendorLayout>
      <div className="p-6">
        <h2 className="text-2xl font-semibold mb-4">Payment History</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="border rounded-lg shadow-sm overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">S.No</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((item, index) => (
                  <TableRow key={item._id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{item.reason}</TableCell>
                    <TableCell className="text-green-600 font-medium">
                      ₹ {item.amount}
                    </TableCell>
                    <TableCell>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </VendorLayout>
  )
}

export default withVendorAuth(PaymentHistory)

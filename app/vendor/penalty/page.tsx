'use client'

import VendorLayout from '@/components/vendor/vendorLayout'
import withVendorAuth from '@/components/vendor/withVendorAuth'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useEffect, useState } from 'react'

// import CreatePenaltyDialog from '@/components/vendor/CreatePenaltyDialog'

interface Driver {
  _id: string;
  driverName: string;
  driverMobileNo: string;
}

interface Vendor {
  _id: string;
  name: string;
}

interface Order {
  _id: string;
  bookingId: string;
  driver: Driver;
}

interface Penalty {
  _id: string;
  bookingId: string;
  amount: number;
  driver: Driver;
  vendor: Vendor;
  description: string;
  reversed: boolean;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const Penalty = () => {
  const [penalties, setPenalties] = useState<Penalty[]>([])
  const [vendorId, setVendorId] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState<boolean>(false)
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch logged in vendor
        const vendorResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getLoggedInVendor`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        })

        if (!vendorResponse.ok) {
          throw new Error('Failed to fetch vendor data')
        }

        const vendorData = await vendorResponse.json()
       setVendorId(vendorData.vendor._id)
        // Fetch penalties for this vendor
        const penaltiesResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/penalty/getAll/${vendorData.vendor._id}`)
        if (!penaltiesResponse.ok) {
          throw new Error('Failed to fetch penalties')
        }
        const penaltiesData: ApiResponse<Penalty[]> = await penaltiesResponse.json()
        setPenalties(penaltiesData.data)

        // Fetch orders for this vendor
        const ordersResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/fetchOrder/${vendorData.vendor._id}`)
        if (!ordersResponse.ok) {
          throw new Error('Failed to fetch orders')
        }
        const ordersData: ApiResponse<Order[]> = await ordersResponse.json()
        setOrders(ordersData.data)

      } catch (err) {
        console.error('Error fetching data:', err)
        setError(err instanceof Error ? err.message : 'An unknown error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleCreatePenalty = async (data: { bookingId: string; amount: string; description: string; driver: string; }) => {
    try {
      if (!vendorId) {
        throw new Error('Vendor ID is not available')
      }

      // Find the driver object by ID
      const selectedDriver = orders
        .map(order => order.driver)
        .find(driver => driver._id === data.driver);

      if (!selectedDriver) {
        throw new Error('Selected driver not found')
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/penalty/create`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookingId: data.bookingId,
          amount: Number(data.amount),
          description: data.description,
          driver: selectedDriver,
          vendor: vendorId,
          reversed: false
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create penalty')
      }

      const createdPenalty: ApiResponse<Penalty> = await response.json()
      setPenalties([createdPenalty.data, ...penalties])
      setShowCreateDialog(false)
    } catch (err) {
      console.error('Error creating penalty:', err)
      setError(err instanceof Error ? err.message : 'Failed to create penalty')
    }
  }

  if (loading) {
    return (
      <VendorLayout>
        <div className="p-4 max-w-[70vw]">
          <h1 className="text-2xl font-semibold mb-4">Penalty Issued</h1>
          <p>Loading...</p>
        </div>
      </VendorLayout>
    )
  }

  if (error) {
    return (
      <VendorLayout>
        <div className="p-4 max-w-[70vw]">
          <h1 className="text-2xl font-semibold mb-4">Penalty Issued</h1>
          <p className="text-red-500">Error: {error}</p>
        </div>
      </VendorLayout>
    )
  }

  return (
    <VendorLayout>
      <div className="p-4 max-w-[70vw]">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Penalty Issued</h1>
    
        </div>
        
        <Card>
          <CardContent className="p-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Penalty Description</TableHead>
                  <TableHead>Penalty Amount</TableHead>
                  <TableHead>Added On</TableHead>
                  <TableHead>Reversed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {penalties.length > 0 ? (
                  penalties.map((penalty) => (
                    <TableRow key={penalty._id}>
                      <TableCell className="text-blue-600 cursor-pointer hover:underline">
                        {penalty.bookingId}
                      </TableCell>
                      <TableCell>
                        {penalty.driver?.driverName} ({penalty.driver?.driverMobileNo})
                      </TableCell>
                      <TableCell>{penalty.description}</TableCell>
                      <TableCell>₹{penalty.amount}</TableCell>
                      <TableCell>
                        {new Date(penalty.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell>{penalty.reversed ? 'Yes' : 'No'}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">
                      No penalties found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* <CreatePenaltyDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
          onSubmit={handleCreatePenalty}
          orders={orders}
        /> */}
      </div>
    </VendorLayout>
  )
}

export default withVendorAuth(Penalty)
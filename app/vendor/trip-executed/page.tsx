"use client"

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { Calendar as CalendarIcon, Download, RotateCw } from 'lucide-react'
import VendorLayout from "@/components/vendor/vendorLayout"
import withVendorAuth from "@/components/vendor/withVendorAuth"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  Popover, PopoverContent, PopoverTrigger
} from "@/components/ui/popover"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Trip {
  _id: string
  bookingId: string
  amount: string
  carType: string
  startDate: string
  endDate: string
  status: string
  cashCollected: string
  vendorCost: string
  finalAmount: string
  startTime : string
  endTime : string
  driver: { driverName: string, driverMobileNo: string },
  
}

const TripExecuted = () => {
  const [vendorId, setVendorId] = useState<string | null>(null)
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  

  const [fromDate, setFromDate] = useState<Date>(() => {
    const date = new Date()
    date.setDate(date.getDate() - 1)
    return date
  })
  const [toDate, setToDate] = useState<Date>(new Date())

  const [bookingId, setBookingId] = useState('')
  const [carType, setCarType] = useState('')

  useEffect(() => {
    const fetchVendor = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getLoggedInVendor`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        })
        if (!response.ok) throw new Error('Not authenticated')

        const data = await response.json()
        setVendorId(data.vendor._id)
      } catch (err) {
        console.error('Failed to fetch vendor:', err)
      }
    }
    fetchVendor()
  }, [])

  useEffect(() => { if (vendorId) fetchTrips() }, [vendorId, fromDate, toDate])

  const fetchTrips = async () => {
    if (!vendorId) return
    setLoading(true)
    setError(null)
    try {
      let url = `${process.env.NEXT_PUBLIC_baseURL}/api/tripExecuted/getTripExecutedData/${vendorId}?startDate=${format(fromDate, 'yyyy-MM-dd')}&endDate=${format(toDate, 'yyyy-MM-dd')}`
      if (bookingId) url += `&bookingId=${bookingId}`
      if (carType) url += `&carType=${carType}`
      const response = await fetch(url, { credentials: 'include' })
      if (!response.ok) throw new Error('Failed to fetch trips')
      const data = await response.json()
      setTrips(data.data)
    } catch (err) {
      setError(
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'Failed to fetch trips'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setBookingId('')
    setCarType('')
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    setFromDate(yesterday)
    setToDate(new Date())
  }

 const handleDownload = () => {
  if (trips.length === 0) {
    console.log('No trips to download');
    return;
  }

  // Prepare CSV headers
  const headers = [
    'Booking ID',
    'Amount',
    'Car Type',
    'Start Date',
    'End Date',
    'Status',
    'Cash Collected',
    'Vendor Cost',
    'Final Amount',
    'Driver Name',
    'Driver Phone',
    'Vendor Name',
    'Vendor Phone'
  ];

  // Prepare CSV rows
  const rows = trips.map(trip => [
    trip.bookingId,
    trip.amount,
    trip.carType,
    trip.startDate,
    trip.endDate,
    trip.status,
    trip.cashCollected,
    trip.vendorCost,
    trip.finalAmount,
    trip.driver?.driverMobileNo|| '',
    trip.driver?.driverMobileNo || '',
  ]);

  // Build full CSV string
  const csvContent = [
    headers.join(','), // header row
    ...rows.map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  // Create Blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'trips.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


  return (
    <VendorLayout>
      <Card className="mt-6 max-w-[70vw]">
        <CardHeader><CardTitle>Trip Executed Report</CardTitle></CardHeader>
        <CardContent>

          {/* Search Filters */}
          <div className="space-y-4 mb-6">
            {/* Input Fields Row - Compact Size */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Booking ID</label>
                <Input
                  className="h-9"
                  placeholder="Search booking..."
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Car Type</label>
                <Input
                  className="h-9"
                  placeholder="Filter by type..."
                  value={carType}
                  onChange={(e) => setCarType(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">From Date</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 w-full justify-start">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(fromDate, "MMM dd")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={fromDate} onSelect={(date) => date && setFromDate(date)} />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">To Date</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 w-full justify-start">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(toDate, "MMM dd")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={toDate} onSelect={(date) => date && setToDate(date)} />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Action Buttons Row - Compact Size */}
            <div className="flex gap-2">
              <Button className="h-9" onClick={fetchTrips} disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </Button>
              <Button className="h-9" variant="outline" onClick={handleReset}>
                <RotateCw className="mr-2 h-4 w-4" /> Reset
              </Button>
              <Button className="h-9" variant="outline" onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" /> Download
              </Button>
            </div>
          </div>

          {/* Show selected range */}
          <p className="mb-4 font-semibold">
            PAST BOOKINGS FROM {format(fromDate, 'yyyy-MM-dd')} TO {format(toDate, 'yyyy-MM-dd')}.
          </p>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Car Type</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>End Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Cash Collected</TableHead>
                  <TableHead>Vendor Cost</TableHead>
                  <TableHead>Final Amount after Penalty</TableHead>
                  <TableHead>Driver Details</TableHead>
                  <TableHead>Cab Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trips.length > 0 ? (
                  trips.map((trip) => (
                    <TableRow key={trip._id}>
                      <TableCell>{trip.bookingId}</TableCell>
                      <TableCell>{trip.amount}</TableCell>
                      <TableCell>{trip.carType}</TableCell>
                      <TableCell>{format(new Date(trip.startDate), 'yyyy-MM-dd')}</TableCell>
                      <TableCell>{trip.startTime}</TableCell>
                      <TableCell>{format(new Date(trip.endDate), 'yyyy-MM-dd')}</TableCell>
                      <TableCell>{trip.endTime}</TableCell>
                      <TableCell>{trip.status}</TableCell>
                      <TableCell>{trip.cashCollected}</TableCell>
                      <TableCell>{trip.vendorCost}</TableCell>
                      <TableCell>{trip.finalAmount}</TableCell>
                      <TableCell>{trip.driver?.driverName} ({trip.driver?.driverMobileNo})</TableCell>
                      <TableCell>-</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center py-4">
                      {loading ? 'Loading...' : 'No trips found'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

        </CardContent>
      </Card>
    </VendorLayout>
  )
}

export default withVendorAuth(TripExecuted)
"use client"

import { useState, useEffect } from 'react'
import VendorLayout from "@/components/vendor/vendorLayout"
import withVendorAuth from "@/components/vendor/withVendorAuth"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import toast from 'react-hot-toast'

interface Incentive {
  _id: string
  vendor: {
    _id: string
    name: string
  }
  amount: string
  description: string
  createdAt: string
}

const IncentivePage = () => {
  const [incentives, setIncentives] = useState<Incentive[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLoggedInVendorAndIncentives()
  }, [])

  const fetchLoggedInVendor = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getLoggedInVendor`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Not authenticated')
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Failed to fetch logged-in vendor:', error)
      return null
    }
  }

  const fetchLoggedInVendorAndIncentives = async () => {
    try {
      const vendorData = await fetchLoggedInVendor()

      if (!vendorData || !vendorData.vendor._id) {
        throw new Error('Vendor not found')
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/incentive/getIncentiveByVendor/${vendorData.vendor._id}`)
      const data = await response.json()

      if (data.success) {
        setIncentives(data.data)
      } else {
        throw new Error(data.message)
      }
    } catch (error) {
      console.error('Error fetching incentives:', error)
      toast.error("Failed to fetch incentives")
    } finally {
      setLoading(false)
    }
  }

  // Function to format date with time
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString() // This will include both date and time
  }

  return (
    <VendorLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Your Incentives</h1>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <Table>
            <TableCaption>A list of your recent incentives.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Amount</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Date & Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incentives.map((incentive) => (
                <TableRow key={incentive._id}>
                  <TableCell>{incentive.amount}</TableCell>
                  <TableCell>{incentive.description}</TableCell>
                  <TableCell>
                    {formatDateTime(incentive.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </VendorLayout>
  )
}

export default withVendorAuth(IncentivePage)
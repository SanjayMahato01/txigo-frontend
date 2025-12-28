"use client"

import VendorLayout from "@/components/vendor/vendorLayout"
import withVendorAuth from "@/components/vendor/withVendorAuth"
import { useEffect, useState } from "react"
import { format } from "date-fns"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

interface EarningHistory {
  _id: string
  reason: string
  amount: string
  historyType: string
  orderId: {
    _id: string
    orderNumber: string
  }
  createdAt: string
}

const EarningsPage = () => {
  const [loading, setLoading] = useState(true)
  const [vendorData, setVendorData] = useState<any>(null)
  const [earningHistory, setEarningHistory] = useState<EarningHistory[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch vendor data
        const vendorRes = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getLoggedInVendor`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        
        if (!vendorRes.ok) throw new Error('Failed to fetch vendor data')
        const vendor = await vendorRes.json()
        setVendorData(vendor.vendor)

        // Fetch earning history (all types)
        const historyRes = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/earningHistory/earning-history/${vendor.vendor._id}/earning`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        
        if (!historyRes.ok) throw new Error('Failed to fetch earning history')
        const history = await historyRes.json()
        setEarningHistory(history.data)

      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <VendorLayout>
      <div className="p-4 md:p-6 space-y-6">
        <h1 className="text-2xl font-bold">Earnings</h1>
        
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 rounded-lg" />
            <Skeleton className="h-64 rounded-lg" />
          </div>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Lifetime Earnings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">₹{vendorData?.earnings || '0'}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                     
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Description</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {earningHistory.length > 0 ? (
                      earningHistory.map((transaction) => (
                        <TableRow key={transaction._id}>
                          <TableCell>{format(new Date(transaction.createdAt), 'PPp')}</TableCell>
                        
                          <TableCell>
                            <Badge 
                              variant={transaction.historyType === 'credit' ? 'default' : 'destructive'}
                            >
                              {transaction.historyType.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell className={`text-right font-medium ${
                            transaction.historyType === 'credit' ? 'text-green-500' : 'text-red-500'
                          }`}>
                            {transaction.historyType === 'credit' ? '+' : '+'}₹{transaction.amount}
                          </TableCell>
                          <TableCell>{transaction.reason}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          No transactions found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </VendorLayout>
  )
}

export default withVendorAuth(EarningsPage)
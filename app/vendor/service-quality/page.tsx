"use client"

import VendorLayout from '@/components/vendor/vendorLayout'
import withVendorAuth from '@/components/vendor/withVendorAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import Link from 'next/link'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import toast from 'react-hot-toast'
import { fetchLoggedInVendor } from '@/actions'


interface TripReview {
  _id: string
  bookingId: string
  checked: boolean
  feedbackDate: string
  driver: {
    driverName: string
    driverMobileNo: string
  }
  rating: string
  penalty: string
  vendorComment?: string
  customerComment?: string
}

interface SummaryData {
  totalBookings: number
  feedbackReceived: number
  excellent: number
  good: number
  average: number
  poor: number
  horrible: number
  penaltyApplied: number
}

const ServiceQuality = () => {
  const [reviews, setReviews] = useState<TripReview[]>([])
  const [summary, setSummary] = useState<SummaryData>({
    totalBookings: 0,
    feedbackReceived: 0,
    excellent: 0,
    good: 0,
    average: 0,
    poor: 0,
    horrible: 0,
    penaltyApplied: 0
  })
  const [loading, setLoading] = useState(true)
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [commentText, setCommentText] = useState('')
  const [vendorId,setVendorId] = useState("")
  
 useEffect(() => {
  const fetchVendor = async () => {
    const vendor = await fetchLoggedInVendor();
    if (vendor) {
      setVendorId(vendor.vendor._id);
    }
  };

  fetchVendor();
}, []);


  useEffect(() => {
    if(vendorId){
      fetchReviews()
    }
  }, [vendorId])

  const fetchReviews = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/tripReviews/getByVendor/${vendorId}`)
      const data = await response.json()

      if (data.success) {
        setReviews(data.data)
        calculateSummary(data.data)
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
      toast.error('Failed to fetch reviews')
    } finally {
      setLoading(false)
    }
  }

  const calculateSummary = (reviews: TripReview[]) => {
    const summaryData: SummaryData = {
      totalBookings: reviews.length,
      feedbackReceived: reviews.length, // Assuming all have feedback since they're in this list
      excellent: reviews.filter(r => r.rating === 'excellent').length,
      good: reviews.filter(r => r.rating === 'good').length,
      average: reviews.filter(r => r.rating === 'average').length,
      poor: reviews.filter(r => r.rating === 'poor').length,
      horrible: reviews.filter(r => r.rating === 'horrible').length,
      penaltyApplied: reviews.filter(r => r.penalty && r.penalty !== '0').length
    }
    setSummary(summaryData)
  }

  const handleCheckToggle = async (reviewId: string, isChecked: boolean) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/tripReviews/checkReview/${reviewId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ checked: isChecked })
      })

      const data = await response.json()

      if (data.success) {
        setReviews(reviews.map(review =>
          review._id === reviewId ? { ...review, checked: isChecked } : review
        ))
      }
    } catch (error) {
      console.error('Error updating checked status:', error)
      toast.error('Failed to update checked status')
    }
  }

  const startEditingComment = (review: TripReview) => {
    setEditingCommentId(review._id)
    setCommentText(review.vendorComment || '')
  }

  const saveComment = async () => {
    if (!editingCommentId) return

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/tripReviews/checkReview/${editingCommentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ vendorComment: commentText })
      })

      const data = await response.json()

      if (data.success) {
        setReviews(reviews.map(review =>
          review._id === editingCommentId ? { ...review, vendorComment: commentText } : review
        ))
        setEditingCommentId(null)
        toast.success('Comment saved successfully')
      }
    } catch (error) {
      console.error('Error saving comment:', error)
      toast.error('Failed to save comment')
    }
  }

  const cancelEditing = () => {
    setEditingCommentId(null)
    setCommentText('')
  }

  const calculateNPS = () => {
    const total = summary.feedbackReceived
    if (total === 0) return 0

    const promoters = summary.excellent
    const detractors = summary.poor + summary.horrible
    return Math.round(((promoters - detractors) / total) * 100)
  }

  if (loading) {
    return (
      <VendorLayout>
        <div className="p-4">Loading...</div>
      </VendorLayout>
    )
  }

  return (
    <VendorLayout>
      <div className="p-4 space-y-6 max-w-[70vw]">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Customer Feedback Bookings</h2>
          <div className="text-sm text-muted-foreground">
            Overall NPS: <span className="font-semibold">{calculateNPS()}%</span> |
            Last 30 days NPS: N.A
          </div>
        </div>

        {/* Summary Table */}
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead> </TableHead>
                    <TableHead>Overall</TableHead>
                    <TableHead>Checked By You</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Booking Executed</TableCell>
                    <TableCell>{summary.totalBookings}</TableCell>
                    <TableCell>{reviews.filter(r => r.checked).length}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Feedback Received</TableCell>
                    <TableCell>{summary.feedbackReceived}</TableCell>
                    <TableCell>{reviews.filter(r => r.checked).length}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Excellent</TableCell>
                    <TableCell>{summary.excellent}</TableCell>
                    <TableCell>{reviews.filter(r => r.rating === 'excellent' && r.checked).length}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Good</TableCell>
                    <TableCell>{summary.good}</TableCell>
                    <TableCell>{reviews.filter(r => r.rating === 'good' && r.checked).length}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Average</TableCell>
                    <TableCell>{summary.average}</TableCell>
                    <TableCell>{reviews.filter(r => r.rating === 'average' && r.checked).length}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Poor</TableCell>
                    <TableCell>{summary.poor}</TableCell>
                    <TableCell>{reviews.filter(r => r.rating === 'poor' && r.checked).length}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Horrible</TableCell>
                    <TableCell>{summary.horrible}</TableCell>
                    <TableCell>{reviews.filter(r => r.rating === 'horrible' && r.checked).length}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Penalty Applied</TableCell>
                    <TableCell>{summary.penaltyApplied}</TableCell>
                    <TableCell>{reviews.filter(r => r.penalty && r.penalty !== '0' && r.checked).length}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Feedback Table */}
        <Card>
          <CardHeader>
            <CardTitle>Feedback Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Checked</TableHead>
                    <TableHead>Booking Id</TableHead>
                    <TableHead>Feedback Date</TableHead>
                    <TableHead>Driver Details</TableHead>
                    <TableHead>Rating (click to check penalty)</TableHead>
                    <TableHead>Penalty</TableHead>
                    <TableHead>Add Your Comments</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.map((review) => (
                    <TableRow key={review._id}>
                      <TableCell>
                        <Checkbox
                          checked={review.checked}
                          onCheckedChange={(checked) =>
                            handleCheckToggle(review._id, checked as boolean)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Link href="#" className="text-blue-600 underline">
                          {review.bookingId}
                        </Link>
                      </TableCell>
                      <TableCell>{review.feedbackDate}</TableCell>
                      <TableCell>
                        {review.driver?.driverName} ({review.driver?.driverMobileNo})
                      </TableCell>
                      <TableCell>
                        <Link href="#" className="text-blue-600 underline">
                          {review.rating.charAt(0).toUpperCase() + review.rating.slice(1)}
                        </Link>
                      </TableCell>
                      <TableCell>{review.penalty || '0'}</TableCell>
                      <TableCell>
                        {editingCommentId === review._id ? (
                          <div className="flex gap-2 items-center">
                            <Input
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              placeholder="Enter your comment"
                              className="min-w-[300px]" // Added minimum width
                              autoFocus // Automatically focuses the input when it appears
                            />
                            <Button size="sm" onClick={saveComment}>Save</Button>
                            <Button size="sm" variant="outline" onClick={cancelEditing}>
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => startEditingComment(review)}
                            variant={review.vendorComment ? 'secondary' : 'default'}
                          >
                            {review.vendorComment ? 'Edit Comment' : '+ Add'}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  )
}

export default withVendorAuth(ServiceQuality)
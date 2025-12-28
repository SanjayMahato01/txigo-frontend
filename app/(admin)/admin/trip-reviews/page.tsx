"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface MyDriver {
  _id: string;
  driverName: string;
  driverAddress: string;
  driverMobileNo: string;
  driverEmail: string;
  alternativeName: string;
  alternativePhone: string;
  relationshipWithAlternative: string;
  aadharNumber: string;
  aadharFrontImage?: string;
  aadharBackImage?: string;
  panNumber: string;
  panFrontImage?: string;
  panBackImage?: string;
  drivingLicenseNumber: string;
  drivingLicenseFrontImage?: string;
  drivingLicenseBackImage?: string;

}

export interface Order {
  _id: string;
  name: string;
  phone: string;
  email: string;
  pickup: string;
  drop?: string;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  ridefare: string;
  carType: string;
  orderType: string;
  bookingId: string;
}

export interface TripReview {
  _id: string;
  bookingId: string;
  feedbackDate: string;
  rating: "horrible" | "poor" | "average" | "good" | "excellent";
  penalty?: string;
  vendorComment?: string;
  customerComment?: string;
  driver: MyDriver;
  order: Order;
  createdAt?: string
}

export default function TripReviewsPage() {
  const [reviews, setReviews] = useState<TripReview[]>([]);
  const [selectedReview, setSelectedReview] = useState<TripReview | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/tripReviews/getAllReviews`);
      setReviews(res.data.data);
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const openModal = (review: TripReview) => {
    setSelectedReview(review);
    setIsOpen(true);
  };

  if (loading) {
    return <div className="p-4 text-center text-lg">Loading reviews...</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Trip Reviews</h1>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Booking ID</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Feedback Date</TableHead>
            <TableHead>Feedback Time</TableHead>
            <TableHead>Driver</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reviews.map((review) => (
            <TableRow key={review._id}>
              <TableCell>{review.bookingId}</TableCell>
              <TableCell>{review.rating}</TableCell>
              <TableCell>{review.feedbackDate}</TableCell>
              <TableCell>{review.createdAt ? new Date(review.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "-" }</TableCell>
              <TableCell>{review?.driver?.driverName || "-"}</TableCell>
              <TableCell>
                <Button variant="outline" onClick={() => openModal(review)}>
                  View Details
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Trip Review Details</DialogTitle>
          </DialogHeader>

          {selectedReview && (
            <div className="space-y-2 text-sm">
              <p><b>Booking ID:</b> {selectedReview.bookingId}</p>
              <p><b>Rating:</b> {selectedReview.rating}</p>
              <p><b>Feedback Date:</b> {selectedReview.feedbackDate}</p>
              <p>
                <b>Feedback Time:</b> {selectedReview.createdAt ? new Date(selectedReview.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "-"}
              </p>
              <p><b>Customer Comment:</b> {selectedReview.customerComment || "-"}</p>
              <p><b>Vendor Comment:</b> {selectedReview.vendorComment || "-"}</p>
              <p><b>Penalty:</b> {selectedReview.penalty || "-"}</p>

              <div className="mt-4 border-t pt-2">
                <h3 className="font-semibold">Driver Details:</h3>
                <p><b>Name:</b> {selectedReview.driver?.driverName}</p>
                <p><b>Phone:</b> {selectedReview.driver?.driverMobileNo}</p>
                <p><b>Email:</b> {selectedReview.driver?.driverEmail}</p>
                <p><b>Address:</b> {selectedReview.driver?.driverAddress}</p>
              </div>

              <div className="mt-4 border-t pt-2">
                <h3 className="font-semibold">Order Details:</h3>
                <p><b>Customer Name:</b> {selectedReview.order?.name}</p>
                <p><b>Phone:</b> {selectedReview.order?.phone}</p>
                <p><b>Email:</b> {selectedReview.order?.email}</p>
                <p><b>Pickup:</b> {selectedReview.order?.pickup}</p>
                <p><b>Drop:</b> {selectedReview.order?.drop}</p>
                <p><b>Fare:</b> ₹{selectedReview.order?.ridefare}</p>
                <p><b>Car Type:</b> {selectedReview.order?.carType}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

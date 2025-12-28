'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

type Order = {
  _id: string;
  name: string;
  phone: string;
  email: string;
  pickup: string;
  drop?: string;
  pinCode?: string;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  ridefare: string;
  advancePayment?: string;
  orderType: string;
  distance?: string;
  bookingStatus: "booked" | "pending" | "cancelled";
  nightAllowence?: string;
  extraHr?: string;
  extraKm?: string;
  waitingCharge?: string;
  bookingId?: string;
  createdAt: string;
  updatedAt: string;
  rideStatus: string;
  customerReviewd: boolean;
  driver: string;
  vendor: string;
};

interface OrderHistoryProps {
  userId: string | undefined; 
}

export default function OrderHistory({ userId }: OrderHistoryProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'history'>('all');

  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [currentRating, setCurrentRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/user/userOrders/${userId}`
        );

        if (!response.ok) {
          throw new Error('No Orders found for this user.');
        }

        const data = await response.json();
        setOrders(data?.orders);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'An unknown error occurred'
        );
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchOrders();
    }
  }, [userId]);

  const filteredOrders = orders.filter((order) => {
    const now = new Date();
    const pickupDateTime = new Date(`${order.pickupDate}T${order.pickupTime}`);
    const isPastOrder = pickupDateTime < now;
    const isCompleted = order.rideStatus === "completed";

    if (activeTab === 'upcoming') {
      return (
        order.bookingStatus === "booked" &&
        !isCompleted &&
        !isPastOrder
      );
    }

    if (activeTab === 'history') {
      return (
        isCompleted ||
        order.bookingStatus === "cancelled"
      );
    }

    return (
      order.bookingStatus === "pending" ||
      (order.bookingStatus === "booked" && !isCompleted)
    );
  });

  const redirectToOrderDetails = (orderId: string) => {
    router.push(`/order-details/${orderId}`);
  };

  const handleSubmitFeedback = async (order: Order) => {
    if (!selectedBookingId || currentRating === 0) return;

    setIsSubmittingFeedback(true);

    try {
      const ratingMap = {
        1: "horrible",
        2: "poor",
        3: "average",
        4: "good",
        5: "excellent"
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/tripReviews/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookingId: selectedBookingId,
          feedbackDate: new Date().toISOString().split('T')[0],
          rating: ratingMap[currentRating as keyof typeof ratingMap],
          customerComment: feedbackComment,
          order: order._id,
          driver: order.driver,
          vendor: order.vendor
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit feedback');
      }

      setIsFeedbackModalOpen(false);
      setCurrentRating(0);
      setFeedbackComment('');
      setSelectedBookingId(null);

      toast.success('Thank you for your feedback!');
      window.location.reload();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  // JSX (unchanged except for using filteredOrders)
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Order History</h2>
      {/* Tab Navigation */}
      <div className="mb-4 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto pb-2" aria-label="Tabs">
          <div className="flex space-x-8">
            {['all', 'upcoming', 'history'].map((tab) => {
              const now = new Date();
              const count = orders.filter(order => {
                const pickupDateTime = new Date(`${order.pickupDate}T${order.pickupTime}`);
                const isPastOrder = pickupDateTime < now;
                const isCompleted = order.rideStatus === "completed";

                if (tab === 'all') {
                  return (
                    order.bookingStatus === "pending" ||
                    (order.bookingStatus === "booked" && !isCompleted)
                  );
                } else if (tab === 'upcoming') {
                  return (
                    order.bookingStatus === "booked" &&
                    !isCompleted &&
                    !isPastOrder
                  );
                } else if (tab === 'history') {
                  return (
                    isCompleted ||
                    order.bookingStatus === "cancelled"
                  );
                }
                return false;
              }).length;

              const labelMap: Record<string, string> = {
                all: "All Orders",
                upcoming: "Upcoming",
                history: "History"
              };

              const isActive = activeTab === tab;

              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`whitespace-nowrap py-4 px-2 border-b-2 font-medium text-sm focus:outline-none transition-colors duration-200
                    ${isActive
                      ? 'border-indigo-500 text-indigo-600 bg-indigo-50 rounded-t'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  {labelMap[tab]} ({count})
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
        </div>
      ) : error ? (
        <div className="text-red-500 text-center py-4">{error}</div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-gray-500 text-center py-4">No orders found for this category.</div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const pickupDateTime = new Date(`${order.pickupDate}T${order.pickupTime}`);
            const isPastOrder = pickupDateTime < new Date();
            const isCompleted = order.rideStatus === "completed";

            const status =
              order.bookingStatus === "cancelled"
                ? "Cancelled"
                : isCompleted
                  ? "Completed"
                  : order.bookingStatus === "pending"
                    ? "Pending"
                    : isPastOrder
                      ? "Completed"
                      : "Upcoming";

            return (
              <div
                key={order._id}
                className={`border-b border-gray-200 pb-4 last:border-0 last:pb-0 cursor-pointer hover:bg-gray-50 transition-colors duration-200 ${order.bookingStatus === "cancelled" ? "bg-red-50" : ""
                  }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mb-1 ${order.bookingStatus === "booked"
                      ? isCompleted ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"
                      : order.bookingStatus === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                      }`}>
                      {status}
                    </span>

                    <h3 className="font-medium text-gray-900">
                      Order from {order.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      <span className="font-semibold">Pickup Date:</span>{" "}
                      <span className="text-indigo-600 font-semibold">
                        {order.pickupDate.split('T')[0]}
                      </span>{" "}
                      at {order.pickupTime}
                    </p>
                    <p className="text-sm text-gray-500">
                      <span className="font-semibold">From:</span> {order.pickup}
                    </p>
                    {order.drop && (
                      <p className="text-sm text-gray-500">
                        <span className="font-semibold">To:</span> {order.drop}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end">
                    {order.rideStatus !== "completed" && <span className="font-medium text-gray-800">
                      ₹{parseFloat(order.ridefare).toFixed(2)}
                    </span>}
                    {order.bookingId && (
                      <span className="text-xs text-gray-500 mt-1">
                        ID: {order.bookingId}
                      </span>
                    )}
                    {order.rideStatus && (
                      <span className="text-xs text-gray-500 mt-1">
                        Ride Status: {order.rideStatus}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-2 justify-end">
                  <button
                    onClick={() => redirectToOrderDetails(order._id)}
                    className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-md text-sm hover:bg-indigo-200"
                  >
                    View Details
                  </button>
                  {(order.rideStatus === "completed" && order.customerReviewd === false) && (
                    <button
                      onClick={() => {
                        setSelectedBookingId(order?.bookingId ?? null);
                        setIsFeedbackModalOpen(true);
                      }}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded-md text-sm hover:bg-green-200"
                    >
                      Give Feedback
                    </button>
                  )}
                  <a
                    href="/contact-us"
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200"
                  >
                    Contact Us
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Feedback Modal */}
      {isFeedbackModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Rate Your Trip</h3>

            <div className="flex justify-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setCurrentRating(star)}
                  className="text-2xl mx-1 focus:outline-none"
                >
                  {star <= currentRating ? '⭐' : '☆'}
                </button>
              ))}
            </div>

            <div className="mb-4">
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
                Your Feedback (optional)
              </label>
              <textarea
                id="comment"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                value={feedbackComment}
                onChange={(e) => setFeedbackComment(e.target.value)}
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setIsFeedbackModalOpen(false);
                  setCurrentRating(0);
                  setFeedbackComment('');
                }}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSubmitFeedback(filteredOrders.find(o => o.bookingId === selectedBookingId)!)}
                disabled={isSubmittingFeedback || currentRating === 0}
                className={`px-4 py-2 rounded-md ${currentRating === 0 || isSubmittingFeedback ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'} text-white`}
              >
                {isSubmittingFeedback ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
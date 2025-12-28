"use client"

import { withDriverAuth } from "@/components/driver/DriverAuthWrapper"
import Layout from "@/components/driver/DriverLayout"
import { useRouter } from "next/navigation"

import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { FiRefreshCw, FiSend } from "react-icons/fi"

interface Order {
  id: string
  bookingId: string
  pickup: string
  destination: string
  pickupTime: string
  fare: string
  status: "available" | "accepted" | "completed" | "rejected" | "promotional"
  orderType: string
  isPromotional?: boolean
  bookingStatus?: String
}

interface PromotionalOrder {
  id: string
  city: string
  price: number
  message: string
  expiresAt: Date
}

interface DriverPlan {
  _id: string
  name: "regular" | "prime" | "primePlus"
  price: number
  gst: number
  commission: number
  penalty: number
}

interface Driver {
  id: string
  city: string
  plan?: DriverPlan
  name: string
  walletBalance?: string
}

const UpcomingRides = () => {
  const [driver, setDriver] = useState<Driver | null>(null)
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<any[]>([])
  const [acceptedOrders, setAcceptedOrders] = useState<any[]>([])
  const [driverCity, setDriverCity] = useState<string>("")
  const [showAcceptedOnly, setShowAcceptedOnly] = useState(false)
  const [transferringOrderId, setTransferringOrderId] = useState<string | null>(null)
  const [promotionalOrder, setPromotionalOrder] = useState<PromotionalOrder | null>(null)
  const [showCancelModal, setShowCancelModal] = useState<any>({ show: false, orderId: null });
  const [cancelReason, setCancelReason] = useState("");
  const router = useRouter()
  const cancelOrder = async (orderId: string, reason: string) => {
    try {
      // 1. Cancel the order (replace this with your actual cancel API)
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/order/cancel/${orderId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          driverId: driver?.id,
          reason
        })
      });

      const data = await response.json();

      if (data.success) {
        setAcceptedOrders(prev =>
          prev.map(order =>
            order.id === orderId ? { ...order, status: "cancelled" } : order
          )
        );

        // 2. Create history record
        await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/history/createHistory`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            HistoryType: "cancelOrder",
            description: `Order cancelled by ${driver?.name} for reason: ${reason}`
          })
        });
      }

      window.location.reload()
    } catch (error) {
      console.error('Error cancelling order:', error);
    }
  };

  // Fetch driver data
  useEffect(() => {
    const fetchDriver = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getCurrentDriver`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        const data = await response.json()

        if (data.success && data.driver) {
          const driverData = {
            id: data.driver._id,
            city: data.driver.city,
            plan: data.driver.pilotType,
            name: data.driver.name,
            walletBalance: data.driver.walletBalance
          }
          setDriver(driverData)
          setDriverCity(data.driver.city)

          // Fetch accepted orders for this driver after setting driver data
          fetchAcceptedOrders(data.driver._id)
        }
      } catch (error) {
        console.error('Error fetching driver:', error)
      } finally {
        setLoading(false)
      }
    }

    const fetchAcceptedOrders = async (driverId: string) => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver2/getAllOrdersBySoloDriverId/${driverId}`)
        const data = await response.json()

        if (data.orders && Array.isArray(data.orders)) {
          const formattedOrders = data.orders.map((order: any) => ({
            id: order._id,
            bookingId: order.bookingId || `BOOK-${order._id.slice(-4)}`,
            pickup: order.pickup,
            destination: order.drop || order.destination,
            pickupTime: new Date(order.pickupDate).toLocaleString(),
            fare: `₹${order.ridefare || order.fare || '0'}`,
            status: "accepted",
            orderType: order.orderType,
            isPromotional: false,
            bookingStatus: order.bookingStatus
          }))

          setAcceptedOrders(formattedOrders)
        }
      } catch (error) {
        console.error('Error fetching accepted orders:', error)
      }
    }

    fetchDriver()
  }, [])

  const generatePromotionalOrder = (driverCity: string): Order => {
    const pickupLocations = [
      `${driverCity} Railway Station`,
      `${driverCity} Airport`,
      `Downtown ${driverCity}`,
      `${driverCity} Bus Stand`,
      `City Center, ${driverCity}`
    ]

    const destinations = [
      `${driverCity} Mall`,
      `${driverCity} University`,
      `${driverCity} Hospital`,
      `Suburb, ${driverCity}`,
      `Residential Area, ${driverCity}`
    ]

    const randomPickup = pickupLocations[Math.floor(Math.random() * pickupLocations.length)]
    const randomDestination = destinations[Math.floor(Math.random() * destinations.length)]

    // Generate random fare between 100 and 500, rounded to nearest 50
    const fareAmount = Math.round((Math.random() * 400 + 100) / 50) * 50
    const orderTypes = ["One-Way", "Outstation", "Roundtrip"];
    const randomIndex = Math.floor(Math.random() * orderTypes.length);
    return {
      id: `${Date.now()}`,
      bookingId: `${Math.floor(Math.random() * 9000) + 1000}`,
      pickup: randomPickup,
      destination: randomDestination,
      pickupTime: new Date(Date.now() + 3600000).toLocaleString(), // 1 hour from now
      fare: `₹${fareAmount} `,
      status: "available",
      orderType: orderTypes[randomIndex],
      isPromotional: true
    }
  }


  useEffect(() => {
    if (!driver || !driverCity) return

    const checkAndShowPromotionalOrder = () => {
      const PROMOTION_INTERVAL = 4 * 60 * 60 * 1000 // 4 hours in milliseconds
      const lastPromotionTime = localStorage.getItem('lastPromotionTime')
      const currentTime = new Date().getTime()

      // Check if 4 hours have passed since last promotion
      if (!lastPromotionTime || (currentTime - Number(lastPromotionTime)) >= PROMOTION_INTERVAL) {
        const promoOrder = generatePromotionalOrder(driverCity)

        setOrders(prev => {
          // Only add if not already exists
          if (!prev.some(order => order.id === promoOrder.id)) {
            // Update last promotion time
            localStorage.setItem('lastPromotionTime', currentTime.toString())

            return [promoOrder, ...prev]
          }
          return prev
        })
      }
    }

    // Initial check
    checkAndShowPromotionalOrder()

    // Check every hour (we could make this more frequent if needed)
    const promotionInterval = setInterval(checkAndShowPromotionalOrder, 60 * 60 * 1000)

    return () => clearInterval(promotionInterval)
  }, [driver, driverCity])


  useEffect(() => {
    if (!driver || !driverCity) return

    const fetchOrders = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/getOrdersUnassigned`);
        const data = await response.json();

        let formattedOrders: Order[] = [];

        if (Array.isArray(data)) {
          const filteredOrders = data.filter(order => {
            const normalizeCity = (city: string) =>
              city.toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ').trim();

            const orderCity = normalizeCity(order.pickup || '');
            const driverCityNormalized = normalizeCity(driverCity || '');

            const isSameCity =
              orderCity.includes(driverCityNormalized) ||
              driverCityNormalized.includes(orderCity.split(' ')[0]);

            const normalizedOrderType = order.orderType?.toLowerCase().replace(/-/g, '').replace(/\s+/g, '');

            // Ensure selectedDrivers is an array of strings
            const selectedDrivers = Array.isArray(order.selectedDrivers)
              ? order.selectedDrivers.map((id: any) => id.toString())
              : [];

            const currentDriverId = driver.id.toString();

            // --- 1. Admin-specific check ---
            if (order.isAdmin === true) {
              return selectedDrivers.includes(currentDriverId);
            }

            // --- 2. selectedDrivers check (custom broadcast) ---
            if (selectedDrivers.includes(currentDriverId)) {
              return true;
            }

            // --- 3. City & Plan check (normal broadcast) ---
            if (!driver.plan) return false;

            let isAllowedOrderType = false;
            switch (driver.plan.name) {
              case 'regular':
                isAllowedOrderType = ['oneway', 'roundtrip', 'rental'].includes(normalizedOrderType);
                break;
              case 'prime':
              case 'primePlus':
                isAllowedOrderType = ['oneway', 'roundtrip', 'outstation', 'rental'].includes(normalizedOrderType);
                break;
              default:
                isAllowedOrderType = false;
            }

            return isSameCity && isAllowedOrderType;
          });

          formattedOrders = filteredOrders.map(order => ({
            id: order._id,
            bookingId: order.bookingId || `BOOK-${order._id.slice(-4)}`,
            pickup: order.pickup,
            destination: order.drop || order.destination,
            pickupTime: new Date(order.pickupDate).toLocaleString(),
            fare: `₹${order.ridefare || order.fare || '0'}`,
            status: "available" as const,
            orderType: order.orderType,
            isPromotional: false,
          }));
        }

        setOrders(prev => {
          const newOrders = formattedOrders.filter(
            newOrder => !prev.some(existing => existing.id === newOrder.id)
          );

          if (newOrders.length > 0 && typeof window !== 'undefined') {
            if ('vibrate' in navigator) {
              navigator.vibrate([200, 100, 200]);
            }

            const audio = new Audio('/notification.mp3');
            audio.play().catch(e => console.log('Audio play failed:', e));

            newOrders.forEach(order => {
              const pickupLocation = order.pickup.split(',')[0];
              const notificationMsg = `New ride available near ${pickupLocation}`;

              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('New Ride Available', {
                  body: notificationMsg,
                  icon: '/favicon.ico'
                });
              } else if ('Notification' in window && Notification.permission !== 'denied') {
                Notification.requestPermission().then(permission => {
                  if (permission === 'granted') {
                    new Notification('New Ride Available', {
                      body: notificationMsg,
                      icon: '/favicon.ico'
                    });
                  }
                });
              }

              if (!('Notification' in window)) {
                alert(notificationMsg);
              }
            });
          }

          return [...prev, ...newOrders];
        });
      } catch (error) {
        console.error('Error fetching orders:', error);
      }
    };


    // Initial fetch
    fetchOrders()

    // Set up polling every 5 seconds
    const interval = setInterval(fetchOrders, 5000)

    return () => clearInterval(interval)
  }, [driver, driverCity])

  useEffect(() => {
    if (!driverCity) return

    const showPromotionalNotification = () => {
      // Generate random price between 100 and 500, rounded to nearest 50
      const price = Math.round((Math.random() * 400 + 100) / 50) * 50

      const promotionalMessage = `new order ${driverCity}! `

      const newPromoOrder: PromotionalOrder = {
        id: `${Date.now()}`,
        city: driverCity,
        price,
        message: promotionalMessage,
        expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000) // Expires in 4 hours
      }

      setPromotionalOrder(newPromoOrder)

      // Show notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('New order!', {
          body: promotionalMessage,
          icon: '/favicon.ico'
        })
      } else if ('Notification' in window && Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('Special Promotion!', {
              body: promotionalMessage,
              icon: '/favicon.ico'
            })
          }
        })
      }

      // Play sound
      const audio = new Audio('/notification.mp3')
      audio.play().catch(e => console.log('Audio play failed:', e))
    }

    // Initial call
    showPromotionalNotification()

    // Set interval for every 4 hours
    const interval = setInterval(showPromotionalNotification, 4 * 60 * 60 * 1000)

    return () => clearInterval(interval)
  }, [driverCity])

const handleAcceptOrder = async (order: Order) => {
  if (order.isPromotional) {
    alert('Sorry, this promotional order has already been accepted by someone else. Please try a different order.')
    setOrders(prev => prev.filter(o => o.id !== order.id))
    return
  }

  if (Number(driver?.walletBalance) < 0) {
    toast.error('Your wallet balance is not sufficient')
    return
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver2/assignSoloDriver/${order.id}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ soloDriverId: driver?.id })
    })

    const data = await res.json()

    if (data.order) {
      setAcceptedOrders(prev => [...prev, { ...order, status: "accepted" }])
      setOrders(prev => prev.filter(o => o.id !== order.id))
    } else {
      setOrders(prev => prev.map(o =>
        o.id === order.id ? { ...o, status: "rejected", fare: "₹0 (Taken)" } : o
      ))
    }

    // Use router refresh instead of hard reload
    router.refresh()
  } catch (err) {
    console.error('Error accepting order:', err)
  }
}


  const handleRejectOrder = (orderId: string) => {
    setOrders(prev => prev.filter(o => o.id !== orderId))
  }

  const completeOrder = async (orderId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver2/complete`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          driverId: driver?.id
        })
      })

      const data = await response.json()

      if (data.success) {
        setAcceptedOrders(prev =>
          prev.map(order =>
            order.id === orderId ? { ...order, status: "completed" } : order
          )
        )
      }
    } catch (error) {
      console.error('Error completing order:', error)
    }
  }

  const handleTransferOrder = async (orderId: string) => {
    try {
      setTransferringOrderId(orderId)


      await new Promise(resolve => setTimeout(resolve, 1000))

      // Remove the transferred order from the list
      setOrders(prev => prev.filter(o => o.id !== orderId))

    } catch (error) {
      console.error('Error transferring order:', error)
    } finally {
      setTransferringOrderId(null)
    }
  }

  // Get driver plan name for display
  const getDriverPlanName = () => {
    if (!driver?.plan) return ""
    switch (driver.plan.name) {
      case 'regular': return "Regular"
      case 'prime': return "Prime"
      case 'primePlus': return "Prime Plus"
      default: return ""
    }
  }

  const toggleAcceptedOrdersView = () => {
    setShowAcceptedOnly(!showAcceptedOnly)
  }

  return (
    <Layout activePath="/driver/upcoming-rides">
      <div className="p-4">
        {/* Driver Plan Info */}
        {driver?.plan && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="font-medium">
              Your Plan: <span className="text-blue-600">{getDriverPlanName()}</span>
              {driver.plan.name === 'prime' && (
                <span className="ml-2 text-sm text-blue-500">
                  (Can accept Outstation rides)
                </span>
              )}
            </p>
          </div>
        )}

        {/* Toggle between upcoming and accepted rides - Navigation style */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="flex space-x-4">
            <button
              onClick={() => setShowAcceptedOnly(false)}
              className={`py-2 px-1 font-medium text-sm border-b-2 transition-colors duration-200 ${!showAcceptedOnly ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              Upcoming Rides
            </button>
            <button
              onClick={() => setShowAcceptedOnly(true)}
              className={`py-2 px-1 font-medium text-sm border-b-2 transition-colors duration-200 ${showAcceptedOnly ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              Accepted Rides
            </button>
          </nav>
        </div>

        {/* Upcoming Rides Content */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              {showAcceptedOnly ? 'My Accepted Rides' : 'Available Rides'}
            </h2>
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-1 text-blue-500 hover:text-blue-700"
            >
              <FiRefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <>
              {/* Mobile Card View (shown on small screens) */}

              <div className="md:hidden space-y-4">
                {showAcceptedOnly ? (
                  acceptedOrders.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <p>No accepted rides</p>
                      <p>Accepted orders will appear here</p>
                    </div>
                  ) : (
                    acceptedOrders.filter(o => o.status !== "completed").map(order => (
                      <div key={order.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-bold">{order.bookingId}</p>
                            <p className="text-sm capitalize">{order.orderType}</p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs ${order.status === "accepted" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"}`}>
                            {order.status === "accepted" ? "Upcoming" : "Completed"}
                          </span>
                        </div>
                        <div className="mt-3 space-y-1">
                          <p className="text-sm"><span className="font-medium">Pickup:</span> {order.pickup}</p>
                          <p className="text-sm"><span className="font-medium">Destination:</span> {order.destination}</p>
                          <p className="text-sm"><span className="font-medium">Time:</span> {order.pickupTime}</p>
                          <p className={`text-sm font-medium ${order.orderType.toLowerCase().includes('outstation') ? 'text-blue-600' : 'text-green-600'}`}>
                            <span className="font-normal">Fare:</span> {order.fare}
                          </p>
                        </div>
                        {order.status === "accepted" && (
                          <button
                            onClick={() => completeOrder(order.id)}
                            className="mt-3 w-full py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600"
                          >
                            Complete Ride
                          </button>
                        )}
                      </div>
                    ))
                  )
                ) : orders.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No rides available</p>
                    <p>New rides will appear here automatically</p>
                  </div>
                ) : (
                  orders.map(order => (
                    <div key={order.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold">{order.bookingId}</p>
                          <p className="text-sm capitalize">{order.orderType}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs ${order.status === "available" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                          {order.status === "available" ? "Available" : "Taken"}
                        </span>
                      </div>
                      <div className="mt-3 space-y-1">
                        <p className="text-sm"><span className="font-medium">Pickup:</span> {order.pickup}</p>
                        <p className="text-sm"><span className="font-medium">Destination:</span> {order.destination}</p>
                        <p className="text-sm"><span className="font-medium">Time:</span> {order.pickupTime}</p>
                        <p className={`text-sm font-medium ${order.orderType.toLowerCase().includes('outstation') ? 'text-blue-600' : 'text-green-600'}`}>
                          <span className="font-normal">Fare:</span> {order.fare}
                        </p>
                      </div>
                      <div className="mt-3 flex space-x-2">
                        {order.status === "available" ? (
                          <>
                            <button
                              onClick={() => handleAcceptOrder(order)}
                              className="flex-1 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleTransferOrder(order.id)}
                              disabled={transferringOrderId === order.id}
                              className="flex-1 py-2 bg-yellow-500 text-white rounded-lg text-sm hover:bg-yellow-600 disabled:opacity-50 flex items-center justify-center"
                            >
                              {transferringOrderId === order.id ? 'Transferring...' : (
                                <>
                                  <FiSend className="inline mr-1" /> Transfer
                                </>
                              )}
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleRejectOrder(order.id)}
                            className="w-full py-2 bg-gray-500 text-white rounded-lg text-sm hover:bg-gray-600"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Desktop Table View (shown on medium screens and up) */}
              <div className="hidden md:block">
                {showAcceptedOnly ? (
                  acceptedOrders.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <p>No accepted rides</p>
                      <p>Accepted orders will appear here</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Booking ID</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Type</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Pickup</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Destination</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Time</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Fare</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Action</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {acceptedOrders.filter(o => o.status !== "completed").map(order => (
                            <tr key={order.id}>
                              <td className="px-4 py-2 whitespace-nowrap text-sm">{order.bookingId}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm capitalize">
                                {order.orderType}
                                {order.orderType.toLowerCase().includes('outstation') && ' (LD)'}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm">{order.pickup}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm">{order.destination}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm">{order.pickupTime}</td>
                              <td className={`px-4 py-2 whitespace-nowrap text-sm font-medium ${order.orderType.toLowerCase().includes('outstation') ? 'text-blue-600' : 'text-green-600'}`}>
                                {order.fare}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm">
                                <span className={`px-2 py-1 rounded-full text-xs ${order.bookingStatus === "pending" ? "bg-yellow-100 text-yellow-800" :
                                  order.bookingStatus === "booked" ? "bg-blue-100 text-blue-800" :
                                    "bg-red-100 text-red-800"
                                  }`}>
                                  {order.bookingStatus === "pending" ? "Pending" :
                                    order.bookingStatus === "booked" ? "Booked" :
                                      "Cancelled"}
                                </span>
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm space-x-2">
                                {order.bookingStatus === "booked" && (
                                  <>
                                    <button
                                      onClick={() => completeOrder(order.id)}
                                      className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600"
                                    >
                                      Complete
                                    </button>
                                    <button
                                      onClick={() => setShowCancelModal({ show: true, orderId: order.id })}
                                      className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {showCancelModal.show && (
                        <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50">
                          <div className="bg-white p-6 rounded-lg w-96">
                            <h3 className="text-lg font-medium mb-4">Cancel Order</h3>
                            <p className="mb-4">Are you sure you want to cancel this order?</p>

                            <div className="mb-4">
                              <label htmlFor="cancelReason" className="block text-sm font-medium text-gray-700 mb-1">
                                Reason for cancellation
                              </label>
                              <textarea
                                id="cancelReason"
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                placeholder="Enter reason for cancellation"
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                              />
                            </div>

                            <div className="flex justify-end space-x-3">
                              <button
                                onClick={() => setShowCancelModal({ show: false, orderId: null })}
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={async () => {
                                  try {
                                    await cancelOrder(showCancelModal.orderId, cancelReason);
                                    setShowCancelModal({ show: false, orderId: null });
                                    setCancelReason("");
                                    // Refresh orders or update state as needed
                                  } catch (error) {
                                    console.error("Cancellation failed:", error);
                                  }
                                }}
                                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                                disabled={!cancelReason.trim()}
                              >
                                Confirm Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                ) : orders.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No rides available</p>
                    <p>New rides will appear here automatically</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Booking ID</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Type</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Pickup</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Destination</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Time</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Fare</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {orders.map(order => (
                          <tr key={order.id}>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">{order.bookingId}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm capitalize">
                              {order.orderType}
                              {order.orderType.toLowerCase().includes('outstation') && ' (LD)'}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">{order.pickup}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">{order.destination}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">{order.pickupTime}</td>
                            <td className={`px-4 py-2 whitespace-nowrap text-sm font-medium ${order.orderType.toLowerCase().includes('outstation') ? 'text-blue-600' : 'text-green-600'}`}>
                              {order.fare}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">
                              <span className={`px-2 py-1 rounded-full text-xs ${order.status === "available" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                                {order.status === "available" ? "Available" : "Taken"}
                              </span>
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm space-x-2">
                              {order.status === "available" ? (
                                <>
                                  <button
                                    onClick={() => handleAcceptOrder(order)}
                                    className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600"
                                  >
                                    Accept
                                  </button>
                                  <button
                                    onClick={() => handleTransferOrder(order.id)}
                                    disabled={transferringOrderId === order.id}
                                    className="px-3 py-1 bg-yellow-500 text-white rounded-lg text-sm hover:bg-yellow-600 disabled:opacity-50"
                                  >
                                    {transferringOrderId === order.id ? 'Transferring...' : (
                                      <>
                                        <FiSend className="inline mr-1" /> Transfer
                                      </>
                                    )}
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => handleRejectOrder(order.id)}
                                  className="px-3 py-1 bg-gray-500 text-white rounded-lg text-sm hover:bg-gray-600"
                                >
                                  Remove
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

    </Layout>
  )
}

export default withDriverAuth(UpcomingRides)
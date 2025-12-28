import { useState, useEffect } from 'react';
import axios from 'axios';

interface Order {
  _id: string;
  bookingId: string;
  createdAt: string;
  pickup: string;
  drop?: string;
  carType: string;
  ridefare: string;
  // Add other properties from your schema as needed
}

interface Driver {
  _id: string;
  address?: string;
  state?: string;
  pinCode?: string;
  // Add other driver properties as needed
}

const EarningsComponent = () => {
  const [driver, setDriver] = useState<Driver | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState<'all' | 'week' | 'month'>('all');
  const [totalEarnings, setTotalEarnings] = useState<number>(0);
  const [filteredEarnings, setFilteredEarnings] = useState<number>(0);

  // First fetch the current driver
  useEffect(() => {
    const fetchDriver = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getCurrentDriver`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await res.json();
        setDriver(data.driver);
        return data.driver._id; // Return the driver ID for the next fetch
      } catch (err) {
        console.error("Failed to fetch driver", err);
        setError(err instanceof Error ? err.message : 'Failed to fetch driver information');
        return null;
      }
    };

    const fetchData = async () => {
      const driverId = await fetchDriver();
      if (!driverId) {
        setLoading(false);
        return;
      }

      try {
        // Now fetch the driver's completed orders
        const ordersResponse = await axios.get<{ orders: Order[] }>(
          `${process.env.NEXT_PUBLIC_baseURL}/api/driver2/getDriverCompletedOrder/${driverId}`
        );
        setOrders(ordersResponse.data.orders);
        
        // Calculate total earnings
        const total = ordersResponse.data.orders.reduce((sum, order) => {
          return sum + parseFloat(order.ridefare || '0');
        }, 0);
        setTotalEarnings(total);
        setFilteredEarnings(total);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch earnings data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter earnings based on time period
  useEffect(() => {
    if (timeFilter === 'all') {
      setFilteredEarnings(totalEarnings);
      return;
    }

    const now = new Date();
    const filteredOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt);
      
      if (timeFilter === 'week') {
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return orderDate >= oneWeekAgo;
      } else if (timeFilter === 'month') {
        const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        return orderDate >= oneMonthAgo;
      }
      return true;
    });

    const filteredTotal = filteredOrders.reduce((sum, order) => {
      return sum + parseFloat(order.ridefare || '0');
    }, 0);
    setFilteredEarnings(filteredTotal);
  }, [timeFilter, orders, totalEarnings]);

  const filteredOrdersCount = timeFilter === 'all' 
    ? orders.length 
    : orders.filter(order => {
        const orderDate = new Date(order.createdAt);
        const now = new Date();
        if (timeFilter === 'week') {
          const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return orderDate >= oneWeekAgo;
        } else {
          const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          return orderDate >= oneMonthAgo;
        }
      }).length;

  const averagePerRide = filteredOrdersCount > 0 
    ? (filteredEarnings / filteredOrdersCount).toFixed(2)
    : '0.00';

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline"> {error}</span>
      </div>
    );
  }

  if (!driver) {
    return (
      <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
        <strong className="font-bold">Warning!</strong>
        <span className="block sm:inline"> Driver information not available</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Earnings</h1>
      
      {/* Earnings Summary */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-700">Summary</h2>
          <div className="flex space-x-2">
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value as 'all' | 'week' | 'month')}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Time</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm font-medium text-blue-600">Total Earnings</p>
            <p className="text-2xl font-bold text-gray-800">₹{filteredEarnings.toFixed(2)}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm font-medium text-green-600">Total Rides</p>
            <p className="text-2xl font-bold text-gray-800">{filteredOrdersCount}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm font-medium text-purple-600">Average per Ride</p>
            <p className="text-2xl font-bold text-gray-800">₹{averagePerRide}</p>
          </div>
        </div>
      </div>
      
      {/* Ride History */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-700 mb-6">Ride History</h2>
        
        {orders.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No completed rides found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pickup</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Drop</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Car Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Earnings</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.bookingId}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.pickup}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.drop || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.carType}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">₹{order.ridefare}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EarningsComponent;
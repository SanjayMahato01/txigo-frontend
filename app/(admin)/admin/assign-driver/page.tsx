"use client"

import { useState, useEffect } from 'react';
import axios from 'axios';

interface Order {
  _id: string;
  name: string;
  phone: string;
  pickup: string;
  drop: string;
  pickupDate: string;
  pickupTime: string;
  selectedDrivers: string[];
}

interface Driver {
  _id: string;
  name: string;
  phone: string;
  city: string;
  status: string;
}

interface HistoryRecord {
  _id: string;
  HistoryType: string;
  description: string;
  createdAt: string;
}

const AssignDrivers = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [cancellationHistory, setCancellationHistory] = useState<HistoryRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersResponse, driversResponse] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/getAllAdminOrder`),
          axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getAll`)
        ]);
        setOrders(ordersResponse.data);
        setDrivers(driversResponse.data.drivers);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch data');
        setLoading(false);
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const fetchCancellationHistory = async () => {
    setHistoryLoading(true);
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/history/getHistoryByType?type=cancelOrder`);
      setCancellationHistory(response.data.data);
    } catch (err) {
      console.error('Error fetching cancellation history:', err);
      alert('Failed to load cancellation history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleOrderSelect = (orderId: string) => {
    setSelectedOrder(orderId);
    const order = orders.find(o => o._id === orderId);
    setSelectedDrivers(order?.selectedDrivers || []);
  };

  const handleDriverToggle = (driverId: string) => {
    setSelectedDrivers(prev => 
      prev.includes(driverId) 
        ? prev.filter(id => id !== driverId) 
        : [...prev, driverId]
    );
  };

  const assignDrivers = async () => {
    if (!selectedOrder) return alert('Please select an order');
    if (selectedDrivers.length === 0) return alert('Please select at least one driver');

    try {
      await axios.put(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/assignSelectedDriver/${selectedOrder}`, {
        selectedDriverIds: selectedDrivers
      });
      
      const ordersResponse = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/getAllAdminOrder`);
      setOrders(ordersResponse.data);
      alert('Drivers assigned successfully');
    } catch (err) {
      console.error('Error assigning drivers:', err);
      alert('Failed to assign drivers');
    }
  };

  const handleSelectAllDrivers = () => {
    if (selectedDrivers.length === drivers.length) {
      setSelectedDrivers([]);
    } else {
      setSelectedDrivers(drivers.map(driver => driver._id));
    }
  };

  const toggleHistoryModal = async () => {
    if (!showHistoryModal) {
      await fetchCancellationHistory();
    }
    setShowHistoryModal(!showHistoryModal);
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Assign Drivers to Orders</h1>
        <button 
          onClick={toggleHistoryModal}
          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full"
          title="View Cancellation History"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      </div>
      
      {/* Orders Table */}
      <div className="mb-6">
        <h2 className="font-semibold mb-2">Orders</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full border">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border w-10">Select</th>
                <th className="p-2 border text-left">Customer</th>
                <th className="p-2 border text-left">Pickup</th>
                <th className="p-2 border text-left">Drop</th>
                <th className="p-2 border text-left">Date/Time</th>
                <th className="p-2 border text-left">Assigned Drivers</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr 
                  key={order._id} 
                  className={`hover:bg-gray-50 ${selectedOrder === order._id ? 'bg-blue-50' : ''}`}
                >
                  <td className="p-2 border text-center">
                    <input
                      type="radio"
                      name="selectedOrder"
                      checked={selectedOrder === order._id}
                      onChange={() => handleOrderSelect(order._id)}
                      className="h-4 w-4"
                    />
                  </td>
                  <td className="p-2 border">
                    <div>{order.name}</div>
                    <div className="text-sm text-gray-600">{order.phone}</div>
                  </td>
                  <td className="p-2 border">{order.pickup}</td>
                  <td className="p-2 border">{order.drop}</td>
                  <td className="p-2 border">
                    {new Date(order.pickupDate).toLocaleDateString()} {order.pickupTime}
                  </td>
                  <td className="p-2 border text-sm">
                    {order.selectedDrivers?.length > 0 ? (
                      order.selectedDrivers.map(driverId => {
                        const driver = drivers.find(d => d._id === driverId);
                        return driver ? (
                          <div key={driverId} className="mb-1 last:mb-0">
                            {driver.name} ({driver.status})
                          </div>
                        ) : null;
                      })
                    ) : 'None'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drivers Table */}
      {selectedOrder && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <h2 className="font-semibold">Available Drivers</h2>
            <div>
              <span className="mr-4">Selected: {selectedDrivers.length}</span>
              <button
                onClick={assignDrivers}
                disabled={selectedDrivers.length === 0}
                className={`px-3 py-1 rounded ${
                  selectedDrivers.length > 0 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Assign Drivers
              </button>
            </div>
          </div>
          
          <div className="mb-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={selectedDrivers.length === drivers.length && drivers.length > 0}
                onChange={handleSelectAllDrivers}
                className="h-4 w-4 mr-2"
              />
              <span>Select All Drivers</span>
            </label>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 border w-10">Select</th>
                  <th className="p-2 border text-left">Driver</th>
                  <th className="p-2 border text-left">Phone</th>
                  <th className="p-2 border text-left">City</th>
                  <th className="p-2 border text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map(driver => (
                  <tr key={driver._id} className="hover:bg-gray-50">
                    <td className="p-2 border text-center">
                      <input
                        type="checkbox"
                        checked={selectedDrivers.includes(driver._id)}
                        onChange={() => handleDriverToggle(driver._id)}
                        className="h-4 w-4"
                      />
                    </td>
                    <td className="p-2 border">{driver.name}</td>
                    <td className="p-2 border">{driver.phone}</td>
                    <td className="p-2 border">{driver.city}</td>
                    <td className="p-2 border">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        driver.status === 'active' ? 'bg-green-100 text-green-800' :
                        driver.status === 'block' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {driver.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="p-4 border-b sticky top-0 bg-white z-10">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Cancellation History</h2>
                <button 
                  onClick={toggleHistoryModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-4">
              {historyLoading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
              ) : cancellationHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No cancellation history found</div>
              ) : (
                <div className="space-y-4">
                  {cancellationHistory.map(record => (
                    <div key={record._id} className="border-b pb-4 last:border-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium capitalize">{record.HistoryType}</div>
                          <div className="mt-1 text-gray-700">{record.description}</div>
                        </div>
                        <div className="text-sm text-gray-500 whitespace-nowrap ml-4">
                          {new Date(record.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignDrivers;
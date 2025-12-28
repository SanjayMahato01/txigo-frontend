'use client'

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { formatDistanceToNowStrict } from 'date-fns';

interface Penalty {
  _id: string;
  bookingId: string;
  amount: string;
  driver: {
    _id: string;
    driverName: string;
  };
  vendor: {
    _id: string;
    username: string;
  };
  description: string;
  reversed: boolean;
  createdAt: string;
}

interface Vendor {
  _id: string;
  username: string;
}

interface Driver {
  _id: string;
  driverName: string;
}

interface HistoryItem {
  _id: string;
  description: string;
  createdAt: string;
  HistoryType: string;
}

const Penalties = () => {
  const [penalties, setPenalties] = useState<Penalty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<string>('');
  const [formData, setFormData] = useState({
    bookingId: '',
    amount: '',
    driver: '',
    vendor: '',
    description: '',
    reversed: false
  });
  const [submitting, setSubmitting] = useState(false);
  const [histories, setHistories] = useState<HistoryItem[]>([]);
  const [open, setOpen] = useState(false);
 console.log(histories)
  // Fetch penalties data
  useEffect(() => {
    const fetchPenalties = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/penalty/getAllPenalties`);
        const data = await response.json();

        if (data.success) {
          setPenalties(data.data);
        } else {
          setError(data.message);
        }
      } catch (err) {
        setError('Failed to fetch penalties');
        console.error('Error fetching penalties:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPenalties();
  }, []);

  // Fetch history when dialog opens
  useEffect(() => {
    if (open) {
      fetchHistory();
    }
  }, [open]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/history/getHistoryByType?type=Penalty`);
      if (response.data.success) {
        setHistories(response.data.data);
        console.log(response.data)
      }
    } catch (error) {
      console.error("Error fetching history:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getAll`);
      const data = await response.json();

      if (data.success) {
        setVendors(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch vendors');
      console.error('Error fetching vendors:', err);
    }
  };

  const fetchDriversByVendor = async (vendorId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/driverVendors/${vendorId}`);
      const data = await response.json();

      if (data.success) {
        setDrivers(data.data);
      } else {
        setDrivers([]);
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch drivers');
      console.error('Error fetching drivers:', err);
    }
  };

  const handleOpenModal = async () => {
    setShowModal(true);
    await fetchVendors();
  };

  const handleVendorChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const vendorId = e.target.value;
    setSelectedVendor(vendorId);
    setFormData({ ...formData, vendor: vendorId, driver: '' });
    await fetchDriversByVendor(vendorId);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // First create the penalty
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/penalty/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        // Then create history record
        await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/history/createHistory`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            HistoryType: 'Penalty',
            description: `New penalty created for booking ${formData.bookingId} (Amount: ${formData.amount})`
          })
        });

        // Refresh the penalties list
        const newResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/penalty/getAllPenalties`);
        const newData = await newResponse.json();

        if (newData.success) {
          setPenalties(newData.data);
        }

        setShowModal(false);
        setFormData({
          bookingId: '',
          amount: '',
          driver: '',
          vendor: '',
          description: '',
          reversed: false
        });
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to create penalty');
      console.error('Error creating penalty:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading penalties...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center mt-8">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Penalties Management</h1>
        <div className="flex space-x-3">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg shadow">
                View History
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Penalty History</DialogTitle>
                <DialogDescription>Recent penalty activities</DialogDescription>
              </DialogHeader>

              {loading ? (
                <div className="text-center py-8">Loading history...</div>
              ) : (
                <div className="h-96 overflow-y-auto space-y-4 mt-4">
                  {histories.length > 0 ? (
                    histories.map((history) => (
                      <div key={history._id} className="mb-2 p-3 bg-gray-100 rounded-lg">
                        <div className="font-medium">{history.description}</div>
                        <div className="text-sm text-gray-500">
                          {formatDistanceToNowStrict(new Date(history.createdAt), { addSuffix: true })}
                          <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {history.HistoryType}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-10">No history found.</div>
                  )}
                </div>
              )}
            </DialogContent>
          </Dialog>

          <button
            onClick={handleOpenModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow"
          >
            Create Penalty
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {penalties.map((penalty) => (
                <tr key={penalty._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{penalty.bookingId}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{penalty.amount}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{penalty.driver?.driverName || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{penalty.vendor?.username || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">{penalty.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      penalty.reversed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {penalty.reversed ? 'Reversed' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(penalty.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {penalties.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            No penalties found
          </div>
        )}
      </div>

      {/* Create Penalty Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Create New Penalty</h2>
                <button 
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="bookingId">
                      Booking ID
                    </label>
                    <input
                      type="text"
                      id="bookingId"
                      name="bookingId"
                      value={formData.bookingId}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="amount">
                      Amount
                    </label>
                    <input
                      type="text"
                      id="amount"
                      name="amount"
                      value={formData.amount}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="vendor">
                      Vendor
                    </label>
                    <select
                      id="vendor"
                      name="vendor"
                      value={selectedVendor}
                      onChange={handleVendorChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select Vendor</option>
                      {vendors.map((vendor) => (
                        <option key={vendor._id} value={vendor._id}>
                          {vendor.username}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="driver">
                      Driver
                    </label>
                    <select
                      id="driver"
                      name="driver"
                      value={formData.driver}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                      disabled={!selectedVendor}
                    >
                      <option value="">Select Driver</option>
                      {drivers.map((driver) => (
                        <option key={driver._id} value={driver._id}>
                          {driver.driverName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="description">
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    disabled={submitting}
                  >
                    {submitting ? 'Creating...' : 'Create Penalty'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Penalties;
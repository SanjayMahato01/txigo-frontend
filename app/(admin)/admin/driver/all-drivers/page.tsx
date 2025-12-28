'use client';
import { CheckCircleIcon, ClockIcon, XCircleIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import { FaExclamation } from 'react-icons/fa';

// Options with proper casing to match your data
const statusOptions = ['active', 'blocked', 'pending'];
const pilotTypeOptions = ['regular', 'non-regular'];
const categoryOptions = ['petrol', 'diesel', 'cng', 'ev'];
const carTypeOptions = [
  "MINI/HATCHBACK",
  "SEDAN",
  "SUV",
  "SUV+",
  "13 SEATER TRAVELLER",
  "17 SEATER TRAVELLER",
  "24 SEATER TRAVELLER"
];
const seatOptions = [
  "4 seater",
  "6 seater",
  "13 seater",
  "17 seater",
  "24 seater"
];

const DriverList = () => {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [phoneSearch, setPhoneSearch] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    pilotType: '',
    category: '',
    carType: '',
    seat: '',
  });
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getAll`);
        const data = await res.json();
        setDrivers(data.drivers || []);
        setFiltered(data.drivers || []);
      } catch (error) {
        console.error('Error fetching drivers:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDrivers();
  }, []);

  useEffect(() => {
    let result = [...drivers];

    // Apply filters with case-insensitive comparison
    if (filters.status) {
      result = result.filter(d => d.status?.toLowerCase() === filters.status.toLowerCase());
    }
    if (filters.pilotType) {
      result = result.filter(d => d.pilotType?.toLowerCase() === filters.pilotType.toLowerCase());
    }
    if (filters.category) {
      result = result.filter(d => d.vehicle?.category?.toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.carType) {
      result = result.filter(d => d.vehicle?.carType === filters.carType);
    }
    if (filters.seat) {
      result = result.filter(d => d.vehicle?.seat === filters.seat);
    }
    if (phoneSearch) {
      result = result.filter(d => d.phone?.includes(phoneSearch));
    }
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(d =>
        d.name?.toLowerCase().includes(s) ||
        d.email?.toLowerCase().includes(s) ||
        d.phone?.includes(s)
      );
    }

    setFiltered(result);
    setPage(1);
  }, [drivers, filters, search, phoneSearch]);

  const current = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page]);

  const totalPages = Math.ceil(filtered.length / rowsPerPage);

  if (loading) return <p className="p-4">Loading...</p>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Pilot List</h2>

      {/* Phone search - first line */}
      <div className="mb-4">
        <input
          placeholder="Search by phone number only..."
          className="border px-3 py-2 rounded w-full md:w-1/2"
          value={phoneSearch}
          onChange={e => setPhoneSearch(e.target.value)}
        />
      </div>

      {/* Filters - second line */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-4">
        <select
          className="border px-3 py-2 rounded"
          onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
          value={filters.category}
        >
          <option value="">Category</option>
          {categoryOptions.map(opt => (
            <option key={opt} value={opt.toLowerCase()}>
              {opt.charAt(0).toUpperCase() + opt.slice(1)}
            </option>
          ))}
        </select>

        <select
          className="border px-3 py-2 rounded"
          onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
          value={filters.status}
        >
          <option value="">Status</option>
          {statusOptions.map(opt => (
            <option key={opt} value={opt.toLowerCase()}>
              {opt.charAt(0).toUpperCase() + opt.slice(1)}
            </option>
          ))}
        </select>

        <select
          className="border px-3 py-2 rounded"
          onChange={e => setFilters(f => ({ ...f, pilotType: e.target.value }))}
          value={filters.pilotType}
        >
          <option value="">Pilot Type</option>
          {pilotTypeOptions.map(opt => (
            <option key={opt} value={opt.toLowerCase()}>
              {opt.charAt(0).toUpperCase() + opt.slice(1)}
            </option>
          ))}
        </select>

        <select
          className="border px-3 py-2 rounded"
          onChange={e => setFilters(f => ({ ...f, seat: e.target.value }))}
          value={filters.seat}
        >
          <option value="">Seat</option>
          {seatOptions.map(opt => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <select
          className="border px-3 py-2 rounded"
          onChange={e => setFilters(f => ({ ...f, carType: e.target.value }))}
          value={filters.carType}
        >
          <option value="">Vehicle Type</option>
          {carTypeOptions.map(opt => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {/* General search - third line */}
      <div className="mb-4">
        <input
          placeholder="Search by name, email or phone..."
          className="border px-3 py-2 rounded w-full md:w-1/2"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto shadow rounded border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-2 border">No</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Email</th>
              <th className="p-2 border">Mobile</th>
              <th className="p-2 border">Vehicle Type</th>
              <th className="p-2 border">Registered At</th>
              <th className="p-2 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {current.map((driver, index) => (
              <tr key={driver._id} className="border-t">
                <td className="p-2 border">{(page - 1) * rowsPerPage + index + 1}</td>
                <td className="p-2 border text-sm">
                  {driver.status === 'active' && (
                    <div className="flex items-center text-green-600">
                      <CheckCircleIcon className="w-5 h-5 mr-1" />
                      Active
                    </div>
                  )}

                  {driver.status === 'incomplete' && (
                    <div className="flex items-center text-yellow-600">
                      <FaExclamation className="w-5 h-5 mr-1" />
                      Incomplete
                    </div>
                  )}

                  {driver.status === 'pending' && (
                    <div className="flex items-center text-blue-600">
                      <ClockIcon className="w-5 h-5 mr-1" />
                      Pending
                    </div>
                  )}

                  {driver.status === 'block' && (
                    <div className="flex items-center text-red-600">
                      <XCircleIcon className="w-5 h-5 mr-1" />
                      Blocked
                    </div>
                  )}
                </td>
                <td className="p-2 border">{driver.name}</td>
                <td className="p-2 border">{driver.email}</td>
                <td className="p-2 border">{driver.phone}</td>
                <td className="p-2 border">
                  {driver.vehicle?.type || '-'} - {driver.vehicle?.category || '-'}
                </td>
                <td className="p-2 border">{driver.createdAt?.split('T')[0]}</td>
                <td className="p-2 border">
                  <Link href={`/admin/driver/all-drivers/${driver._id}`}>
                    <button className="bg-blue-500 text-white px-3 py-1 rounded text-sm">
                      View
                    </button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
          disabled={page === 1}
        >
          Previous
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
          disabled={page === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default DriverList;
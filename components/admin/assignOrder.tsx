"use client";

import { useEffect, useState } from "react";

interface Driver {
  _id: string;
  name: string;
  phone: string;
  city: string;
  state?: string;
  vehicle?: {
    category?: string;
    carType?: string;
  };
  pilotType?: string;
}

interface Vendor {
  _id: string;
  name: string;
  city: string;
}

interface Order {
  _id: string;
  name: string;
  email: string;
  phone: string;
  pickup: string;
  carType: string;
  soloDriver?: {
    _id: string;
    name: string;
    city: string;
  };
  vendor?: Vendor;
  selectedDrivers?: string[];
  bookingStatus?: string;
}

interface Props {
  id: string;
}

export default function OrderDetails({ id }: Props) {
  const [activeTab, setActiveTab] = useState<"pilot" | "vendor">("pilot");
  const [order, setOrder] = useState<Order | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [filteredDrivers, setFilteredDrivers] = useState<Driver[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [vehicleCategory, setVehicleCategory] = useState("");
  const [pilotType, setPilotType] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/orders/${id}`);
      const data = await res.json();
      setOrder(data);
      if (data.selectedDrivers) {
        setSelectedDrivers(data.selectedDrivers);
      }
    };
    fetchOrder();
  }, [id]);

  useEffect(() => {
    const fetchDrivers = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getAll`);
      const data = await res.json();
      setDrivers(data.drivers);
      setFilteredDrivers(data.drivers);
    };
    fetchDrivers();
  }, []);


  useEffect(() => {
    let filtered = drivers;

    if (vehicleCategory) {
      filtered = filtered.filter((d) => d.vehicle?.category === vehicleCategory);
    }

    if (pilotType) {
      filtered = filtered.filter((d) => d.pilotType === pilotType);
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (d) =>
          d.state?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (order) {
      const pickupCities = order.pickup.split(',')[0]
        .split('-Cum-')
        .map(city => city.trim().toLowerCase());

      filtered = filtered.filter(driver => {
        const cityMatch = pickupCities.some(city =>
          driver.city.toLowerCase().includes(city)
        );
        const carTypeMatch = order.carType === driver.vehicle?.carType;
        return cityMatch && carTypeMatch;
      });
    }

    setFilteredDrivers(filtered);
  }, [vehicleCategory, pilotType, searchTerm, drivers, order]);

  const handleSelectAll = () => {
    if (selectedDrivers.length === filteredDrivers.length) {
      setSelectedDrivers([]);
    } else {
      setSelectedDrivers(filteredDrivers.map((d) => d._id));
    }
  };

  const handleCheckboxChange = (id: string) => {
    setSelectedDrivers((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  const handleAssignDriver = async (driverId: string) => {
    setIsAssigning(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/assignSelectedDriver/${order?._id}`, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ selectedDriverIds: [driverId] })
      });

      if (res.ok) {
        const updatedOrder = await res.json();
        setOrder(updatedOrder.order);
        setSelectedDrivers(updatedOrder.order.selectedDrivers || []);
        setStatusMessage("Driver assigned successfully");
        setTimeout(() => setStatusMessage(""), 3000);
      } else {
        const errorData = await res.json();
        setStatusMessage(errorData.message || "Error assigning driver");
        setTimeout(() => setStatusMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error assigning driver:", error);
      setStatusMessage("Error assigning driver");
      setTimeout(() => setStatusMessage(""), 3000);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleUnassignDriver = async (driverId: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/unassign-multiple-drivers/${order?._id}`, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ driverIds: [driverId] })
      });
      
      if (res.ok) {
        const updatedOrder = await res.json();
  
        setOrder(updatedOrder.order);
        setSelectedDrivers(updatedOrder.order.selectedDrivers || []);
        setStatusMessage("Driver unassigned successfully");
        setTimeout(() => setStatusMessage(""), 3000);
      } else {
        const errorData = await res.json();
        setStatusMessage(errorData.message || "Error unassigning driver");
        setTimeout(() => setStatusMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error unassigning driver:", error);
      setStatusMessage("Error unassigning driver");
      setTimeout(() => setStatusMessage(""), 3000);
    }
  };

  const handleMultipleAssign = async () => {
    if (!order || selectedDrivers.length === 0) return;
    setIsAssigning(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/${order._id}/assignSelectedDriver`, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ selectedDriverIds: selectedDrivers })
      });

      if (res.ok) {
        const updatedOrder = await res.json();
        setOrder(updatedOrder.order);
        setSelectedDrivers(updatedOrder.order.selectedDrivers || []);
        setStatusMessage("Selected drivers assigned successfully");
        setTimeout(() => setStatusMessage(""), 3000);
      } else {
        const errorData = await res.json();
        setStatusMessage(errorData.message || "Error assigning drivers");
        setTimeout(() => setStatusMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error assigning multiple drivers:", error);
      setStatusMessage("Error assigning drivers");
      setTimeout(() => setStatusMessage(""), 3000);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleUnassignSelected = async () => {
    if (!order || selectedDrivers.length === 0) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/${order._id}/unassign-multiple-drivers`, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ driverIds: selectedDrivers })
      });
      if (res.ok) {
        const updatedOrder = await res.json();
        setOrder(updatedOrder.order);
        setSelectedDrivers(updatedOrder.order.selectedDrivers || []);
        setStatusMessage("Selected drivers unassigned successfully");
        setTimeout(() => setStatusMessage(""), 3000);
      } else {
        const errorData = await res.json();
        setStatusMessage(errorData.message || "Error unassigning drivers");
        setTimeout(() => setStatusMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error unassigning selected drivers:", error);
      setStatusMessage("Error unassigning drivers");
      setTimeout(() => setStatusMessage(""), 3000);
    }
  };

  return (
    <div className="p-4">
      {/* Status Message */}
      {statusMessage && (
        <div className={`mb-4 p-2 rounded ${statusMessage.includes("success") ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {statusMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b mb-4">
        <button
          className={`px-4 py-2 ${activeTab === "pilot" ? "border-b-2 border-blue-500 font-semibold" : ""}`}
          onClick={() => setActiveTab("pilot")}
        >
          Pilot
        </button>
        <button
          className={`px-4 py-2 ${activeTab === "vendor" ? "border-b-2 border-blue-500 font-semibold" : ""}`}
          onClick={() => setActiveTab("vendor")}
        >
          Vendor
        </button>
      </div>

      {/* Booking User Details */}
      {order && (
        <div className="mb-6 bg-white shadow rounded-lg overflow-hidden">
          <div className="bg-blue-600 text-white px-4 py-2 font-semibold">
            Booking User Details
          </div>
          <div className="p-4 space-y-1 text-gray-700">
            <p><span className="font-medium">Name:</span> {order.name}</p>
            <p><span className="font-medium">Email:</span> {order.email}</p>
            <p><span className="font-medium">Phone:</span> {order.phone}</p>
            <p><span className="font-medium">Pickup:</span> {order.pickup}</p>
            <p><span className="font-medium">Car Type:</span> {order.carType}</p>
            <p><span className="font-medium">Status:</span> {order.bookingStatus}</p>
          </div>
        </div>
      )}

      {/* Pilot Section */}
      {activeTab === "pilot" && (
        <div className="mb-6 bg-white shadow rounded-lg overflow-hidden">
          <div className="bg-green-600 text-white px-4 py-2 font-semibold">Pilot</div>
          <div className="p-4">
            {order?.soloDriver ? (
              <div className="space-y-1">
                <p><span className="font-medium">Name:</span> {order.soloDriver.name}</p>
                <p><span className="font-medium">City:</span> {order.soloDriver.city}</p>
              </div>
            ) : (
              <p className="text-gray-500 italic">No main driver assigned</p>
            )}
          </div>
        </div>
      )}

      {/* Allocate Pilots Table */}
      {activeTab === "pilot" && (
        <div className="bg-white shadow p-4 rounded">
          <div className="flex gap-2 mb-4 flex-wrap">
            <button
              onClick={handleMultipleAssign}
              className="bg-green-500 text-white px-3 py-1 rounded disabled:opacity-50"
              disabled={selectedDrivers.length === 0 || isAssigning}
            >
              {isAssigning ? "Assigning..." : "Assign Selected"}
            </button>
            <button
              onClick={handleUnassignSelected}
              className="bg-red-500 text-white px-3 py-1 rounded disabled:opacity-50"
              disabled={selectedDrivers.length === 0}
            >
              Unassign Selected
            </button>

            <select
              value={vehicleCategory}
              onChange={(e) => setVehicleCategory(e.target.value)}
              className="border px-2 py-1 rounded"
            >
              <option value="">Choose Vehicle Category</option>
              <option value="petrol">Petrol</option>
              <option value="diesel">Diesel</option>
              <option value="cng">CNG</option>
              <option value="ev">EV</option>
            </select>

            <input
              type="text"
              placeholder="Pilot Type"
              value={pilotType}
              onChange={(e) => setPilotType(e.target.value)}
              className="border px-2 py-1 rounded"
            />

            <input
              type="text"
              placeholder="Search by state or city"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border px-2 py-1 rounded flex-1"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border">
              <thead>
                <tr className="bg-gray-200">
                  <th className="p-2 border">
                    <input
                      type="checkbox"
                      checked={
                        selectedDrivers.length === filteredDrivers.length &&
                        filteredDrivers.length > 0
                      }
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th className="p-2 border">Pilot Name</th>
                  <th className="p-2 border">Pilot Type</th>
                  <th className="p-2 border">Mobile</th>
                  <th className="p-2 border">Vehicle Category</th>
                  <th className="p-2 border">Car Type</th>
                  <th className="p-2 border">City</th>
                  <th className="p-2 border">State</th>
                  <th className="p-2 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDrivers.map((driver) => {
                  const isAssigned = order?.selectedDrivers?.includes(driver._id);
                  const isSoloDriver = order?.soloDriver?._id === driver._id;

                  return (
                    <tr
                      key={driver._id}
                      className={`text-center ${isAssigned ? 'bg-blue-50' : ''} ${isSoloDriver ? 'bg-green-50' : ''}`}
                    >
                      <td className="p-2 border">
                        <input
                          type="checkbox"
                          checked={selectedDrivers.includes(driver._id)}
                          onChange={() => handleCheckboxChange(driver._id)}
                        />
                      </td>
                      <td className="p-2 border">{driver.name}</td>
                      <td className="p-2 border">{driver.pilotType || "-"}</td>
                      <td className="p-2 border">{driver.phone}</td>
                      <td className="p-2 border">{driver.vehicle?.category || "-"}</td>
                      <td className="p-2 border">{driver.vehicle?.carType || "-"}</td>
                      <td className="p-2 border">{driver.city}</td>
                      <td className="p-2 border">{driver.state || "-"}</td>
                      <td className="p-2 border">
                        {isSoloDriver ? (
                          <span className="text-green-600 font-medium">Main Driver</span>
                        ) : isAssigned ? (
                          <button
                            onClick={() => handleUnassignDriver(driver._id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-sm"
                            disabled={isAssigning}
                          >
                            Unassign
                          </button>
                        ) : (
                          <button
                            onClick={() => handleAssignDriver(driver._id)}
                            className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-sm"
                            disabled={isAssigning}
                          >
                            Assign
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Vendor Tab Content */}
      {activeTab === "vendor" && (
        <div className="bg-white shadow p-4 rounded">
          <p>Vendor allocation table will be added here later.</p>
        </div>
      )}
    </div>
  );
}
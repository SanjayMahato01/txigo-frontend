"use client"

import { withDriverAuth } from "@/components/driver/DriverAuthWrapper"
import Layout from "@/components/driver/DriverLayout"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { FaUserCircle } from "react-icons/fa" // Dummy profile icon

type Driver = {
  _id: string
  name: string
  phone: string
  email?: string
  address?: string
  state?: string
  pinCode?: string
  createdAt: string
  vehicle?: {
    rcNo?: string
    carType?: string
    category?: "petrol" | "diesel" | "cng" | "ev"
  }
  documents?: {
    dlNo?: string
  }
}

const MyDetails = () => {
  const [driver, setDriver] = useState<Driver | null>(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState<Partial<Driver>>({})

  useEffect(() => {
    const fetchDriver = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getCurrentDriver`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        })

        const data = await res.json()
        setDriver(data.driver)
        setFormData({
          address: data.driver.address || "",
          state: data.driver.state || "",
          pinCode: data.driver.pinCode || ""
        })
      } catch (err) {
        console.error("Failed to fetch driver", err)
      } finally {
        setLoading(false)
      }
    }

    fetchDriver()
  }, [])

  const handleChange = (field: "address" | "state" | "pinCode", value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleUpdate = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver2/updateDriver/${driver?._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
       toast.success("Updated successfully")
      } else {
        const result = await res.json()
        alert(result.message || "Update failed")
      }
    } catch (error) {
      console.error("Update error:", error)
    }
  }

  if (loading) {
    return (
      <Layout activePath="/driver/my-details">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500"></div>
        </div>
      </Layout>
    )
  }

  if (!driver) {
    return (
      <Layout activePath="/driver/my-details">
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-600">Failed to load driver details</p>
        </div>
      </Layout>
    )
  }

  return (
    <Layout activePath="/driver/my-details">
      <div className="max-w-md mx-auto p-4 space-y-5 bg-white rounded shadow">

        {/* Header with dummy icon and name */}
        <div className="flex flex-col items-center space-y-1">
          <FaUserCircle className="text-6xl text-gray-400" />
          <h2 className="text-lg font-semibold">{driver.name}</h2>
        </div>

        {/* Display info (non-editable) */}
        <DisplayField label="Mobile" value={driver.phone} />
        <DisplayField label="Email" value={driver.email} />
        <DisplayField label="Vehicle RC No" value={driver.vehicle?.rcNo} />
        <DisplayField label="License No" value={driver.documents?.dlNo} />
        <DisplayField label="Joined On" value={new Date(driver.createdAt).toLocaleDateString()} />

        {/* Editable fields */}
        <EditableInput
          label="Address"
          value={formData.address || ""}
          onChange={(val) => handleChange("address", val)}
        />
        <EditableInput
          label="State"
          value={formData.state || ""}
          onChange={(val) => handleChange("state", val)}
        />
        <EditableInput
          label="Pin Code"
          value={formData.pinCode || ""}
          onChange={(val) => handleChange("pinCode", val)}
        />

        {/* Update button */}
        <div className="text-center">
          <button
            onClick={handleUpdate}
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded mt-2"
          >
            Update
          </button>
        </div>
      </div>
    </Layout>
  )
}

// Input for editable fields
const EditableInput: React.FC<{
  label: string
  value: string
  onChange: (val: string) => void
}> = ({ label, value, onChange }) => (
  <div className="flex flex-col">
    <label className="text-sm text-gray-600 mb-1">{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="border border-gray-300 rounded px-3 py-2 text-sm"
    />
  </div>
)

// Display-only fields
const DisplayField: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <div className="flex justify-between items-center text-sm border-b py-1 text-gray-700">
    <span className="font-medium">{label}:</span>
    <span>{value || "-"}</span>
  </div>
)

export default withDriverAuth(MyDetails)

'use client'

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import axios from "axios"
import toast from "react-hot-toast"

interface ContentItem {
  title: string
  description: string
}

interface DriverContentType {
  _id?: string
  cityName: string
  content: ContentItem[]
}

export default function DriverContent() {
  const [cityList, setCityList] = useState<DriverContentType[]>([])
  const [search, setSearch] = useState("")
  const [formData, setFormData] = useState<DriverContentType>({ 
    cityName: "", 
    content: [{ title: "", description: "" }] 
  })
  const [addToXml, setAddToXml] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [showSearchResults, setShowSearchResults] = useState(false)

  // Fetch all cities
  const fetchData = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/driver-content`)
      setCityList(res.data)
    } catch (error) {
      toast.error("Failed to fetch cities")
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSubmit = async () => {
    if (!formData.cityName.trim()) return toast.error("City name is required")

    try {
      if (formData._id) {
        // Update
        await axios.put(`${process.env.NEXT_PUBLIC_baseURL}/api/driver-content/${formData._id}`, formData)
        toast.success("City updated successfully")
      } else {
        // Create
        await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/driver-content`, formData)
        if (addToXml) {
          const url = `https://www.txigo.com/driver?city=${encodeURIComponent(formData.cityName)}`
          await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/xmlpage/add`, { 
            pageName: formData.cityName, 
            url 
          })
          toast.success("City added to XML")
        }
        toast.success("City added successfully")
      }

      resetForm()
      fetchData()
    } catch (error) {
      toast.error("Operation failed")
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this city?")) {
      try {
        await axios.delete(`${process.env.NEXT_PUBLIC_baseURL}/api/driver-content/${id}`)
        toast.success("City deleted successfully")
        fetchData()
      } catch (error) {
        toast.error("Failed to delete city")
      }
    }
  }

  const resetForm = () => {
    setFormData({ cityName: "", content: [{ title: "", description: "" }] })
    setAddToXml(false)
    setIsEditing(false)
    setSearch("")
    setShowSearchResults(false)
  }

  const handleEdit = (city: DriverContentType) => {
    setFormData(city)
    setIsEditing(true)
    setSearch("")
    setShowSearchResults(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const removeContentItem = (index: number) => {
    if (formData.content.length <= 1) {
      toast.error("At least one content item is required")
      return
    }
    const newContent = [...formData.content]
    newContent.splice(index, 1)
    setFormData({ ...formData, content: newContent })
  }

  const filteredCities = cityList.filter(city =>
    city.cityName.toLowerCase().includes(search.toLowerCase())
  )

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setShowSearchResults(e.target.value.length > 0)
  }

  const handleCitySelect = (city: DriverContentType) => {
    handleEdit(city)
    setShowSearchResults(false)
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Driver Content Admin</h1>

      {/* Search Input - Only show when not editing */}
      {!isEditing && (
        <div className="relative">
          <Input
            placeholder="Search city..."
            value={search}
            onChange={handleSearchChange}
            onFocus={() => setShowSearchResults(search.length > 0)}
            onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
          />
          {showSearchResults && filteredCities.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
              {filteredCities.map((city) => (
                <div
                  key={city._id}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onMouseDown={() => handleCitySelect(city)}
                >
                  {city.cityName}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Form Section */}
      <Card>
        <CardContent className="space-y-4 py-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              {isEditing ? `Edit ${formData.cityName}` : "Add New City"}
            </h2>
            {isEditing && (
              <Button variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>

          <Input
            placeholder="City Name"
            value={formData.cityName}
            onChange={(e) => setFormData({ ...formData, cityName: e.target.value })}
          />

          <div className="space-y-4">
            {formData.content.map((item, idx) => (
              <div key={idx} className="grid gap-2 border p-4 rounded-lg relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6"
                  onClick={() => removeContentItem(idx)}
                >
                  <span className="text-red-500">×</span>
                </Button>
                <Input
                  placeholder="Title"
                  value={item.title}
                  onChange={(e) => {
                    const newContent = [...formData.content]
                    newContent[idx].title = e.target.value
                    setFormData({ ...formData, content: newContent })
                  }}
                />
                <Textarea
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => {
                    const newContent = [...formData.content]
                    newContent[idx].description = e.target.value
                    setFormData({ ...formData, content: newContent })
                  }}
                  rows={4}
                />
              </div>
            ))}

            <Button
              variant="outline"
              className="w-full"
              onClick={() =>
                setFormData({
                  ...formData,
                  content: [...formData.content, { title: "", description: "" }]
                })
              }
            >
              + Add Content Item
            </Button>
          </div>

          {/* XML Checkbox - Only show when adding new city */}
          {!isEditing && (
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox 
                id="xml" 
                checked={addToXml} 
                onCheckedChange={(v) => setAddToXml(!!v)} 
              />
              <label htmlFor="xml" className="text-sm font-medium leading-none">
                Add to XML Page
              </label>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button onClick={handleSubmit} className="flex-1">
              {isEditing ? "Update City" : "Add City"}
            </Button>
            {isEditing && (
              <Button 
                variant="destructive" 
                onClick={() => formData._id && handleDelete(formData._id)}
                className="flex-1"
              >
                Delete City
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  )
}
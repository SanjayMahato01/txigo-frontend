"use client"

import { useEffect, useState } from "react"

interface CityContent {
  title: string
  description: string
}

interface CityContentResponse {
  exists: boolean
  cityName?: string
  content?: CityContent[]
  message?: string
}

interface CityContentSectionProps {
  cityName?: string
}

export default function CityContentSection({ cityName }: CityContentSectionProps) {
  const [data, setData] = useState<CityContentResponse | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const bgColors: string[] = [
    "bg-gradient-to-r from-[#f1f5ec] to-[#e8f4f8] hover:from-[#e8f4f8] hover:to-[#f1f5ec]",
    "bg-gradient-to-r from-gray-50 to-[#f8f9fa] hover:from-[#f8f9fa] hover:to-gray-50",
    "bg-gradient-to-r from-white to-[#f1f5ec] hover:from-[#f1f5ec] hover:to-white",
    "bg-gradient-to-r from-[#f8f9fa] to-[#e8f4f8] hover:from-[#e8f4f8] hover:to-[#f8f9fa]",
  ]

  useEffect(() => {
    if (!cityName) {
      setIsLoading(false)
      return
    }

    const fetchCityContent = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/driver-content/city/${encodeURIComponent(cityName)}`
        )

        if (!response.ok) {
          throw new Error(`Failed to fetch content for ${cityName}`)
        }

        const responseData: CityContentResponse = await response.json()
        setData(responseData)
      } catch (err) {
        console.error("Error fetching city content:", err)
        setError(err instanceof Error ? err.message : "Failed to load city content")
      } finally {
        setIsLoading(false)
      }
    }

    fetchCityContent()
  }, [cityName])

  if (!cityName || error || isLoading) return null

  return (
    <section className="py-10 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl md:text-5xl font-bold text-left mb-12 text-gray-900">
          Why drive with Txigo in {data?.cityName}?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data?.content?.map((item, index) => (
            <div
              key={index}
              className={`p-8 rounded-2xl shadow-sm transition-all duration-300 hover:shadow-lg ${bgColors[index % bgColors.length]}`}
            >
              <h3 className="text-2xl md:text-3xl font-bold mb-4 text-gray-800">{item.title}</h3>
              <p className="text-lg text-gray-600 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

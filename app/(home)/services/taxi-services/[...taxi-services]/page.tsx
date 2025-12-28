"use client"

import { BookingForm } from "@/components/BookingForm"
import { CustomerReviewSlider } from "@/components/customer-review"
import StatsSection from "@/components/StatasSection"
import { Card, CardContent } from "@/components/ui/card"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

type CityPrice = {
  _id: string
  name: string
  price: {
    acSedans: string
    acSUVsAndMUVs: string
    premiumSUVs: string
    acTempoTravellers: string
  }
}

const POPULAR_CITIES = [
  { name: "Delhi", path: "/taxi-services/delhi" },
  { name: "Mumbai", path: "/taxi-services/mumbai" },
  { name: "Bangalore", path: "/taxi-services/bangalore" },
  { name: "Hyderabad", path: "/taxi-services/hyderabad" },
  { name: "Chennai", path: "/taxi-services/chennai" },
  { name: "Kolkata", path: "/taxi-services/kolkata" },
  { name: "Pune", path: "/taxi-services/pune" },
  { name: "Jaipur", path: "/taxi-services/jaipur" }
]

const SERVICE_LINKS = [
  { name: "Local Rentals", path: "/local-car-rental" },
  { name: "Outstation Taxi", path: "/outstation-cab" },
  { name: "Airport Taxi", path: "/airport" },
  { name: "Corporate Rental", path: "/corporate" },
  { name: "Tempo Travellers", path: "/tempo-travellers" }
]

export default function TaxiServicesPage() {
  const params = useParams()
  const rawCity = params?.["taxi-services"]
  const [cityData, setCityData] = useState<CityPrice | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const city =
    typeof rawCity === "string"
      ? rawCity
      : Array.isArray(rawCity) && rawCity.length > 0
      ? rawCity[0]
      : ""
  
  const cityName = city ? city.charAt(0).toUpperCase() + city.slice(1) : ""

  useEffect(() => {
    const fetchCityData = async () => {
      try {
        setLoading(true)
        setError(null)

        if (!city) {
          setLoading(false)
          return
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/city/cities`)
        if (!response.ok) {
          throw new Error("Failed to fetch city data")
        }

        const data: CityPrice[] = await response.json()
        const matchedCity = data.find((c) =>
          c.name.toLowerCase().includes(city.toLowerCase())
        )

        if (!matchedCity) {
          throw new Error(`No pricing data found for ${cityName}`)
        }

        setCityData(matchedCity)
      } catch (err) {
        console.error("Error fetching city data:", err)
        setError(err instanceof Error ? err.message : "Failed to load pricing data")
      } finally {
        setLoading(false)
      }
    }

    fetchCityData()
  }, [city, cityName])

  const renderHeroSection = () => (
    <div className="relative md:min-h-[100vh]">
      {/* Background image */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/banner.jpg"
          alt="Travel Background"
          fill
          className="object-cover"
          priority
          quality={100}
        />
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Content */}
      <div className="flex flex-col items-center justify-center p-4 space-y-8 text-center min-h-[70vh]">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 drop-shadow-xl">
            {city 
              ? `Taxi Services in ${cityName}`
              : "Premium Taxi Services Across India"}
          </h1>
          {!city && (
            <p className="text-xl text-white max-w-2xl mx-auto">
              Reliable, affordable, and comfortable taxi rides whenever you need them
            </p>
          )}
        </div>

        <div className="w-full max-w-6xl rounded-xl">
          <BookingForm />
        </div>
      </div>

      {city && (
        <section className="rounded-xl my-3 p-2 md:my-6 shadow-md max-w-3xl mx-auto text-center flex items-center justify-center gap-4">
          <Image src="/rightLeaf.png" alt="Left Leaf" height={20} width={20} className="object-contain" />
          <h2 className="text-[12px] sm:text-sm md:text-lg lg:text-2xl font-extrabold tracking-wide text-white whitespace-nowrap overflow-hidden text-ellipsis">
            India's Top Rated Car Rental Service
          </h2>
          <Image src="/leftLeaf.png" alt="Right Leaf" height={20} width={20} className="object-contain" />
        </section>
      )}
    </div>
  )

  const renderPricingSection = () => {
    if (!city) return null

    return (
      <section className="w-full py-12 bg-gray-50 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-4 text-gray-800 text-center">
            Taxi Prices in {cityName}
          </h2>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              <p className="mt-2 text-gray-600">Loading pricing information...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              <p>{error}</p>
            </div>
          ) : cityData ? (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
                <thead className="bg-blue-100 text-gray-700 text-sm uppercase">
                  <tr>
                    <th className="py-3 px-6 text-left">Vehicle Type</th>
                    <th className="py-3 px-6 text-left">Fare</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700 text-sm divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-6">AC Sedans</td>
                    <td className="py-3 px-6">{cityData.price.acSedans}</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-6">AC SUVs & MUVs</td>
                    <td className="py-3 px-6">{cityData.price.acSUVsAndMUVs}</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-6">Premium SUVs</td>
                    <td className="py-3 px-6">{cityData.price.premiumSUVs}</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="py-3 px-6">AC Tempo Travellers</td>
                    <td className="py-3 px-6">{cityData.price.acTempoTravellers}</td>
                  </tr>
                </tbody>
              </table>
              <div className="bg-blue-50 mt-4 px-4 py-3 text-sm text-blue-700 border-t border-blue-100 rounded-b-md">
                <p>Prices are indicative and may vary based on distance and time</p>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    )
  }

  const renderStaticContent = () => {
    if (city) return null

    return (
      <section className="bg-white py-10">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-semibold mb-6 border-t border-b border-gray-300 py-4">
            Premium Taxi Services Across India
          </h2>

          <p className="mb-4">
            TXIGO has been a trusted name in taxi services across India for over 12 years, 
            offering safe, comfortable, and on-time rides. Whether you're heading across town 
            or planning a long-distance trip, we have a fleet of well-maintained vehicles to 
            suit your travel needs.
          </p>

          <h3 className="text-xl font-medium mt-8 mb-4">Popular Cities</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-8">
            {POPULAR_CITIES.map((city) => (
              <Link 
                key={city.name}
                href={city.path}
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium py-3 px-4 rounded-lg text-center transition-colors"
              >
                {city.name}
              </Link>
            ))}
          </div>

          <h3 className="text-xl font-medium mb-4">Our Services</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {SERVICE_LINKS.map((service) => (
              <Link key={service.name} href={service.path}>
                <Card className="hover:bg-gray-50 transition-colors h-full">
                  <CardContent className="p-4">
                    <h4 className="font-bold mb-2">{service.name}</h4>
                    <p className="text-gray-600">Explore our {service.name.toLowerCase()} options</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <h3 className="text-xl font-medium mb-4">FAQs</h3>
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <p className="font-medium mb-1">How can I book a taxi?</p>
                <p>You can book instantly through our website, mobile app, or by calling our 24/7 customer service at 9088485930.</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="font-medium mb-1">What payment methods do you accept?</p>
                <p>We accept all major credit/debit cards, UPI, net banking, and cash payments.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    )
  }

  const renderCityContent = () => {
    if (!city) return null

    return (
      <>
        <section className="bg-white py-10">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl font-semibold mb-6 border-t border-b border-gray-300 py-4">
              Book the Best Taxi Service in {cityName}
            </h2>

            <p className="mb-4">
              Our Company has been a trusted name in taxi services in {cityName} for over 12 years, 
              offering safe, comfortable, and on-time rides. Whether you're heading across the city 
              or planning a long-distance trip, we have a fleet of well-maintained vehicles to suit 
              your travel needs.
            </p>

            <h3 className="text-xl font-medium mt-8 mb-4">Popular Routes from {cityName}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
              <Link 
                href={`/services/outstation?from=${cityName}&to=Delhi`}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-3 rounded-lg text-center transition-colors"
              >
                {cityName} to Delhi
              </Link>
              <Link 
                href={`/services/outstation?from=${cityName}&to=Mumbai`}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-3 rounded-lg text-center transition-colors"
              >
                {cityName} to Mumbai
              </Link>
              <Link 
                href={`/services/airport?city=${cityName}`}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-3 rounded-lg text-center transition-colors"
              >
                {cityName} Airport
              </Link>
            </div>

            <h3 className="text-xl font-medium mb-4">FAQs</h3>
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">How can I book a cab in {cityName}?</p>
                  <p>Book online through our website or call us directly at 9088485930.</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">Do you offer one-way taxi services?</p>
                  <p>Yes, we provide one-way and round-trip taxi services with no hidden charges.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-10 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl font-semibold mb-6 border-t border-b border-gray-300 py-4">
              Explore More Services
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {SERVICE_LINKS.map((service) => (
                <Link key={service.name} href={service.path}>
                  <Card className="hover:bg-gray-100 transition-colors h-full">
                    <CardContent className="p-4">
                      <h4 className="font-bold mb-2 text-blue-700">{service.name}</h4>
                      <p className="text-gray-600">Click to explore {service.name.toLowerCase()} options</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      {renderHeroSection()}
      
      <StatsSection />
      <CustomerReviewSlider />
      {renderPricingSection()}

      <section className="w-full mt-12">
        <div className="w-[70%] max-w-screen-xl mx-auto text-center rounded-xl px-4 py-6 bg-white border border-blue-500 shadow-[0_0_35px_8px_rgba(59,130,246,0.6)]">
          <h2 className="text-3xl font-semibold text-gray-800 mb-6 pb-2 border-t-4 border-b-4 border-blue-500 inline-block px-6">
            Featured In
          </h2>
          <div className="flex flex-wrap justify-center items-center gap-6 mt-4">
            <img src="/business-standred.png" alt="Business Standard" className="h-24 md:h-28 object-contain px-2" />
            <img src="/mint.png" alt="Mint" className="h-20 md:h-24 object-contain px-2" />
            <img src="/hindustan-times.png" alt="Hindustan Times" className="h-24 md:h-28 object-contain px-2" />
          </div>
        </div>
      </section>

      {renderStaticContent()}
      {renderCityContent()}
    </>
  )
}
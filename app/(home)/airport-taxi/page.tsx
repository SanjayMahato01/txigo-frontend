import { BookingForm } from "@/components/BookingForm";
import { CustomerReviewSlider } from "@/components/customer-review";
import AirportTaxi from "@/components/services/AirportTaxi";
import StatsSection from "@/components/StatasSection";
import { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: 'Book airport taxi at best deal @501 inc all',
  description:
    'Book Airport Taxi Service at best deal, Call @9088485930',
  keywords: [
    "airport taxi", " book airport taxi", " airport taxi service", " airport cab", " airport car rental", " airport car"
  ],
  alternates: {
    canonical: 'https://www.txigo.com/airport-taxi',
  },
  other: {
    copyright: "2025 Txigo.Com All rights reserved",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function AiportTaxi() {
  return (
    <>

      <div className="relative md:h-100">

        {/* Full-screen background image */}
        <div className="absolute inset-0 -z-10">
          <Image
            src="/banner.jpg"
            alt="txigo-book-airport-taxi-near-you"
            fill
            className="object-cover"
            priority
            quality={100}
          />
          <div className="absolute inset-0 bg-black/30" /> {/* Overlay */}
        </div>

        {/* Centered booking card - reduced padding and spacing */}
        <div className="flex flex-col items-center  p-2 space-y-2 md:space-y-4 text-center min-h-[40vh] md:min-h-[60vh]">
          {/* Enhanced Heading Text */}
          <div className="md:mt-0">
            <h1 className="text-sm md:text-5xl font-extrabold text-white drop-shadow-xl">
              <span className="bg-clip-text text-white">
                BOOK AIRPORT TAXI NEAR YOU
              </span>
            </h1>
          </div>

          {/* Booking Form Card */}
          <div className="w-full max-w-md sm:max-w-xl md:max-w-4xl lg:max-w-6xl rounded-xl shadow-lg md:shadow-2xl transition-all duration-300">
            <div className="w-full">
              <BookingForm />
            </div>
          </div>

          {/* Leaf section with reduced gap */}
          <section className="rounded-xl  md:mt-10  max-w-xs sm:max-w-md md:max-w-3xl mx-auto text-center flex items-center justify-center gap-1 md:gap-1">
            {/* Left leaf image */}
            <Image
              src="/rightLeaf.png"
              alt="txigo"
              height={20}
              width={20}
              className="object-contain w-4 h-4 md:w-5 md:h-5"
            />

            {/* Text with responsive sizing */}
            <h2 className="text-xs md:text-lg lg:text-xl font-extrabold tracking-wide text-white whitespace-nowrap">
              India's Top Rated Car Rental Service
            </h2>

            {/* Right leaf image */}
            <Image
              src="/leftLeaf.png"
              alt="txigo"
              height={20}
              width={20}
              className="object-contain w-4 h-4 md:w-5 md:h-5"
            />
          </section>
        </div>

      </div>

      <StatsSection />

      <CustomerReviewSlider page="airport-taxi" />

      <section className="w-full mt-12">
        <div className="w-[70%] max-w-screen-xl mx-auto text-center rounded-xl px-4 py-6 bg-white border border-blue-500 shadow-[0_0_35px_8px_rgba(59,130,246,0.6)]">
          <h2 className="text-3xl font-semibold text-gray-800 mb-6 pb-2 border-t-4 border-b-4 border-blue-500 inline-block px-6">
            Featured In
          </h2>

          <div className="flex flex-wrap justify-center items-center gap-6 mt-4">
            <img
              src="/business-standred.png"
              alt="txigo-airport-taxi-business-standard-media-coverage"
              className="h-24 md:h-28 object-contain px-2"
            />
            <img
              src="/mint.png"
              alt="txigo-airport-taxi-mint-media-coverage"
              className="h-20 md:h-24 object-contain px-2"
            />
            <img
              src="/hindustan-times.png"
              alt="txigo-airport-taxi-hindustan-times-media-coverage"
              className="h-24 md:h-28 object-contain px-2"
            />
          </div>
        </div>
      </section>

      <AirportTaxi />

      <section className="pb-5">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-semibold mb-6 border-t border-b border-gray-300 py-4">
            Popular Cab Services by Txigo
          </h2>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-blue-600 font-medium">
            <li>
              <a href="/" className="hover:underline">Homepage</a>
            </li>
            <li>
              <a href="/one-way-cab" className="hover:underline">One Way Cabs</a>
            </li>
            <li>
              <a href="/airport-taxi" className="hover:underline">Airport Taxi</a>
            </li>
            <li>
              <a href="/corporate-car-rental" className="hover:underline">Corporate Car airport</a>
            </li>
            <li>
              <a href="/" className="hover:underline">Roundtrip Cabs</a>
            </li>
            <li>
              <a href="/tempo-travellers" className="hover:underline">Tempo Travellers and Minibuses</a>
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}

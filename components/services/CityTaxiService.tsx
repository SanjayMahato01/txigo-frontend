"use client"

import { useParams } from "next/navigation";
import StatsSection from "../StatasSection";
import { CustomerReviewSlider } from "../customer-review";
import { BookingForm } from "../BookingForm";
import Image from "next/image";

const CityTaxiServicePage = () => {
  const params = useParams();
  const citySlug = Array.isArray(params?.slug)
    ? params?.slug[0]  // Take first element if it's an array
    : params?.slug as string;


  const formattedCityName = citySlug
    ? citySlug
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
    : 'Your City';

  return (
    <>
      <div className="relative md:h-[75vh]">

        {/* Full-screen background image */}
        <div className="absolute inset-0 -z-10">
          <Image
            src="/banner.jpg"
            alt="txigo-book-taxi-service-near-you"
            fill
            className="object-cover"
            priority
            quality={100}
          />
          <div className="absolute inset-0 bg-black/30" /> {/* Overlay */}
        </div>

        {/* Centered booking card - reduced padding and spacing */}
        <div className="flex flex-col items-center justify-center p-2 space-y-2 md:space-y-4 text-center min-h-[40vh] md:min-h-[60vh]">
          {/* Enhanced Heading Text */}
          <div className="md:mt-0">
            <h1 className="text-sm md:text-5xl font-extrabold text-white drop-shadow-xl">
              <span className="bg-clip-text text-white">
                {formattedCityName} TAXI SERVICE
              </span>
            </h1>
          </div>

          {/* Booking Form Card */}
          <div className="w-full max-w-md sm:max-w-xl md:max-w-4xl lg:max-w-6xl rounded-xl shadow-lg md:shadow-2xl transition-all duration-300">
            <div className="w-full">
              <BookingForm />
            </div>
          </div>
        </div>

        {/* Leaf section with reduced gap */}
        <section className="rounded-xl md:static pb-2  md:mt-10  max-w-xs sm:max-w-md md:max-w-3xl mx-auto text-center flex items-center justify-center gap-1 md:gap-2">
          {/* Left leaf image */}
          <Image
            src="/rightLeaf.png"
            alt="Left Leaf"
            height={16}
            width={16}
            className="object-contain w-6 h-6 md:w-5 md:h-5"
          />

          {/* Text with responsive sizing */}
          <h2 className="text-[10px] md:text-lg lg:text-xl font-extrabold tracking-wide text-white whitespace-nowrap overflow-hidden text-ellipsis">
            India's Top Rated Car Rental Service
          </h2>

          {/* Right leaf image */}
          <Image
            src="/leftLeaf.png"
            alt="Right Leaf"
            height={16}
            width={16}
            className="object-contain w-6 h-6 md:w-5 md:h-5"
          />
        </section>


      </div>


      <StatsSection />
      <CustomerReviewSlider />

      {/* City Services Section */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            {formattedCityName} Taxi Services
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-xl font-bold mb-4">
                Popular Routes in {formattedCityName}
              </h3>
              <ul className="space-y-2">
                {[
                  `${formattedCityName} Airport to City Center`,
                  `${formattedCityName} Railway Station to Hotels`,
                  `${formattedCityName} to Nearby Cities`,
                  `${formattedCityName} City Tour Packages`
                ].map((route, i) => (
                  <li key={i} className="flex items-start">
                    <span className="text-orange-500 mr-2">•</span>
                    {route}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-xl font-bold mb-4">
                Why Choose Us in {formattedCityName}?
              </h3>
              <ul className="space-y-3">
                {[
                  "Local drivers familiar with all routes",
                  "24/7 service across the city",
                  "Fixed rates with no hidden charges",
                  "Clean and comfortable vehicles"
                ].map((benefit, i) => (
                  <li key={i} className="flex items-start">
                    <span className="bg-orange-100 text-orange-600 rounded-full w-5 h-5 flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
                      ✓
                    </span>
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">
            {formattedCityName} Taxi FAQs
          </h2>

          <div className="space-y-4">
            {[
              {
                question: `How much does a taxi cost in ${formattedCityName}?`,
                answer: `Our rates start from ₹10/km for economy cars with no surge pricing.`
              },
              {
                question: `What areas of ${formattedCityName} do you cover?`,
                answer: `We serve all neighborhoods including suburbs and nearby towns.`
              },
              {
                question: `How do I book a taxi in ${formattedCityName}?`,
                answer: `Use our online form above or call our 24/7 customer service.`
              }
            ].map((faq, i) => (
              <div key={i} className="bg-white p-4 rounded-lg shadow">
                <h3 className="font-bold text-lg">{faq.question}</h3>
                <p className="mt-1 text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage Area Section */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">
            We Cover All {formattedCityName}
          </h2>

          <div className="bg-gray-100 p-6 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                "City Center",
                "Airport",
                "Business District",
                "Residential Areas",
                "Tourist Attractions",
                "Shopping Malls",
                "Train Stations",
                "Suburbs"
              ].map((area, i) => (
                <div key={i} className="flex items-center">
                  <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                  <span>{area}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default CityTaxiServicePage;
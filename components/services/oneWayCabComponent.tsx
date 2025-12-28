'use client'

import { BookingForm } from "@/components/BookingForm";
import { CustomerReviewSlider } from "@/components/customer-review";
import StatsSection from "@/components/StatasSection";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { useParams } from 'next/navigation';

export default function OneWayCabBookingPage() {
  const params = useParams();

  const routeSlug = params?.slug;
  const title = routeSlug && routeSlug[0];

  let [currentCity, rest] = title?.split("-to-") || ["", ""];
  let travelCity = rest?.split("-")[0];

  const formatCityName = (city: string) => {
    return city ? city.charAt(0).toUpperCase() + city.slice(1) : '';
  };
  currentCity = formatCityName(currentCity)
  travelCity = formatCityName(travelCity)

  return (
    <>
      <div className="relative h-full md:h-100">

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
        <div className="flex flex-col items-center  p-2 space-y-2 md:space-y-4 text-center min-h-[40vh] md:min-h-[60vh]">
          {/* Enhanced Heading Text */}
          <div className="md:mt-0">
            <h1 className="text-sm md:text-5xl font-extrabold text-white drop-shadow-xl">
              <span className="bg-clip-text text-white">
                {formatCityName(currentCity)} to {formatCityName(travelCity)} One Way Taxi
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

      <CustomerReviewSlider page="one-way-cab" />

      <section className="w-full mt-12">
        <div className="w-[70%] max-w-screen-xl mx-auto text-center rounded-xl px-4 py-6 bg-white border border-blue-500 shadow-[0_0_35px_8px_rgba(59,130,246,0.6)]">
          <h2 className="text-3xl font-semibold text-gray-800 mb-6 pb-2 border-t-4 border-b-4 border-blue-500 inline-block px-6">
            Featured In
          </h2>

          <div className="flex flex-wrap justify-center items-center gap-6 mt-4">
            <img
              src="/business-standred.png"
              alt="txigo-onw-way-cab-business-standard-media-coverage"
              className="h-24 md:h-28 object-contain px-2"
            />
            <img
              src="/mint.png"
              alt="txigo-taxi-service-mint-media-coverage"
              className="h-20 md:h-24 object-contain px-2"
            />
            <img
              src="/hindustan-times.png"
              alt="txigo-onw-way-cab-hindustan-times-media-coverage"
              className="h-24 md:h-28 object-contain px-2"
            />
          </div>
        </div>
      </section>

      <section className="bg-white py-10">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-semibold mb-6 border-t border-b border-gray-300 py-4">
            Book {currentCity} to {travelCity} Taxi with Txigo
          </h2>

          <div className="prose max-w-none">
            <h3 className="text-xl font-medium text-gray-800 mb-4">
              Book {currentCity} to {travelCity} One Way Cabs
            </h3>
            <p className="mb-6">
              Embark on a delightful one way road journey from {currentCity} to {travelCity}, nestled in the spiritual heart of the City. With Txigo's chauffeur-driven cabs, your one-way taxi ride is completed in around 2 hours—becoming more than just a commute; it's a comfortable and scenic adventure. Escape the rush of city traffic, sink into the backseat, and enjoy the serene views of the Indian countryside. Watch as the landscapes evolve, and let the spontaneity of the road take you to lesser-known gems along the route.
            </p>

            <h3 className="text-xl font-medium text-gray-800 mb-4">
              Our {currentCity} to {travelCity} One Way Cab Services
            </h3>
            <p className="mb-6">
              Experience unmatched comfort and dependability with Txigo's premium one way cab service between {currentCity} and {travelCity}. We cater to different travel needs with two convenient options:
            </p>

            <h4 className="text-lg font-semibold text-gray-800 mb-2">Roundtrip Cabs</h4>
            <p className="mb-6">
              Perfect for those looking for a smooth and comfortable travel experience, our roundtrip taxis from {currentCity} to {travelCity} offer complete flexibility and ease. With courteous chauffeurs who ensure a relaxed journey, this option suits both casual outings and business travel where a return is planned. Want to explore more places near {currentCity}? Try our Txigo {currentCity} Car Rental services for multi-destination trips within the City.
            </p>

            <h4 className="text-lg font-semibold text-gray-800 mb-2">Oneway Drops</h4>
            <p className="mb-6">
              If you're planning a one-time trip or simply need a budget-friendly solution, our oneway taxi from {currentCity} to {travelCity} is the ideal choice. You only pay for the travel distance—no return fare! Whether it's a short visit or a meeting, our extensive driver network ensures a reliable and economical ride that fits your budget with No hidden charges. Need to come back later? Book your return {travelCity} to {currentCity} one way cab with us and enjoy attractive discounts.
            </p>

            <h3 className="text-xl font-medium text-gray-800 mb-4">
              One Way Cab Options from {currentCity} to {travelCity}
            </h3>
            <p className="mb-4">
              Choose from a wide variety of cabs suited to every budget and group size. Whether you want to travel in style or prefer an economical option, Txigo has the right vehicle for your journey.
            </p>

            <div className="overflow-x-auto mb-8">
              <table className="min-w-full border border-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Taxi Type</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Capacity</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Best For</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Tata Indica</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">4 passengers</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Budget-conscious travellers</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Toyota Etios</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">4 passengers</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Small families</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Toyota Innova</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">6–7 passengers</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Large group travel</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-xl font-medium text-gray-800 mb-4">
              {currentCity} to {travelCity} One way Cab Rates
            </h3>
            <p className="mb-4">
              We offer transparent pricing for one way cab routes with no hidden charges, so you can plan your trip confidently. Our fares are competitively priced to ensure affordability without compromising on comfort. Fares given below varies based on routes, traffic, date, time, weather conditions and availability. For exact oneway taxi fare from {currentCity} to {travelCity}, contact our Txigo Cab Reservation Desk @9088485930
            </p>

            <div className="overflow-x-auto mb-8">
              <table className="min-w-full border border-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Cab Option</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Roundtrip Fare</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Oneway Drop Rate</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">AC Hatchback</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Rs. 1417</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Rs. 8.75/km</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">AC Sedan</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Rs. 1635</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Rs. 9.75/km</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">AC SUV</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Rs. 2071</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Rs. 14.25/km</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-gray-600 mb-8">
              Need a ride within {travelCity}? We also offer local taxi services in {travelCity} for sightseeing and errands.
            </p>

            <h3 className="text-xl font-medium text-gray-800 mb-4">
              Why Choose Txigo for Your {currentCity} to {travelCity} One Way Taxi Booking?
            </h3>
            <p className="text-gray-600 mb-4">
              With years of expertise in outstation travel, Txigo brings you dependable, high-quality one way taxi service every time:
            </p>
            <ul className="list-disc pl-5 text-gray-600 mb-8">
              <li className="mb-2">Transparent Billing: No hidden fees—what you see is what you pay. Pay for One Way routes in one way cab booking services.</li>
              <li className="mb-2">Reliable Service: Enjoy a safe and smooth journey every time.</li>
              <li className="mb-2">Professional Drivers: Our chauffeurs are trained and courteous.</li>
              <li className="mb-2">Affordable Options: Enjoy premium service at reasonable rates.</li>
              <li>Experience That Counts: Trusted by thousands of travellers for seamless road trips.</li>
            </ul>

            <p className="text-gray-600 mb-8">
              Need a cab in {currentCity}? Book our local rentals or airport taxis in {currentCity} for flexible intra-city travel.
            </p>

            <h3 className="text-xl font-medium text-gray-800 mb-4">FAQs: {currentCity} to {travelCity} Cabs by Txigo</h3>

            <div className="space-y-4">
              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">How long does it take to travel in one way taxi from {currentCity} to {travelCity}?</p>
                  <p>The drive typically takes about 2 hours for the distance. However, travel time may vary depending on road and traffic conditions. Check Google Maps closer to your travel date for real-time info.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">Can I choose a specific car model or make special requests?</p>
                  <p>Yes! Txigo offers a wide range of vehicles including hatchbacks, sedans, SUVs, and even tempo travellers for larger groups. You can specify your preferences while booking.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">What is the one way taxi fare from {currentCity} to {travelCity}?</p>
                  <p>The updated oneway taxi fares are listed above. Prices may vary based on season, demand, or special conditions. Use the Txigo booking platform to get real-time quotes.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">Are tolls and taxes included in the oneway cab fare?</p>
                  <p>For oneway trips, all tolls and state taxes are excluded. For roundtrip bookings, these charges are typically paid directly to the authorities during the trip after checking the bill/receipts.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">What is the cancellation policy?</p>
                  <p>You can cancel your cab up to 24 hours before the scheduled pickup at no cost. A 50% fee applies if cancelled later. To cancel, use the Txigo app, Txigo website or contact our customer support at 9088485930. Refunds if applicable initiated in your Txigo app or website wallet only with a validity period to be used in form of Coupons for next rides.</p>
                </CardContent>
              </Card>

              {/* Original FAQs maintained */}
              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">How can I book a cab from {currentCity} to {travelCity}?</p>
                  <p>You can book online through the website or the Txigo app. You can also call us at 9088485930.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">Do I have to pay full charges or is one-way available?</p>
                  <p>Yes, we offer one-way cab bookings. You only pay for the one-side journey.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">Can I pick a specific car model?</p>
                  <p>Yes, you can choose the type of car that suits your needs.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="font-medium mb-1">How do I get from {currentCity} airport to {travelCity}?</p>
                  <p>You can book a cab from the airport directly to {travelCity}. Just call 9088485930.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className=" py-10">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-semibold mb-6 border-t border-b border-gray-300 py-4">
            Useful Links for Cab Booking
          </h2>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-blue-600 font-medium">
            <li>
              <a href="/" className="hover:underline">Homepage</a>
            </li>
            <li>
              <a href="/outstation-cab" className="hover:underline">Book an Outstation Cab</a>
            </li>
            <li>
              <a href="/local-car-rental" className="hover:underline">Book a Local Hourly Rental</a>
            </li>
            <li>
              <a href="/" className="hover:underline">Reviews & Testimonials</a>
            </li>
            <li>
              <a href="/one-way-cab" className="hover:underline">Book Oneway Cabs</a>
            </li>
            <li>
              <a href="/about" className="hover:underline">Our Company</a>
            </li>
          </ul>
        </div>
      </section>


    </>
  )
}
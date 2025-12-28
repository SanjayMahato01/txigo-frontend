'use client'

import { BookingForm } from "@/components/BookingForm";
import { CustomerReviewSlider } from "@/components/customer-review";
import StatsSection from "@/components/StatasSection";
import Image from "next/image";
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface PageContent {
  _id: string;
  pageName: string;
  url: string;
  content: {
    title: string;
    description: string;
    _id: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export default function OutstationCabPage() {
  const params = useParams();
  const routeSlug = params?.slug;
  const [pageContent, setPageContent] = useState<PageContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [faqContent, setFaqContent] = useState<{ title: string; description: string }[]>([]);

  // Extract and format city names from the slug
  const getFormattedCities = () => {
    if (!routeSlug || !routeSlug[0]) return { from: '', to: '' };

    const slug = routeSlug[0] as string;
    // Remove '-taxi-outstation' from the end if present
    const cleanSlug = slug.replace(/-outstation-taxi$/, '');
    // Split into from and to cities
    const [from, to] = cleanSlug.split('-to-');

    const formatCityName = (city: string) => {
      if (!city) return '';
      // Replace hyphens with spaces and capitalize each word
      return city.replace(/-/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    };

    return {
      from: formatCityName(from),
      to: formatCityName(to),
      cleanSlug
    };
  };

  const { from, to, cleanSlug } = getFormattedCities();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Fetch dynamic content
        const contentRes = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/page-content/check?pageName=outstation&url=${cleanSlug}`
        );

        if (contentRes.ok) {
          const contentData = await contentRes.json();
          if (contentData.success && contentData.data) {
            setPageContent(contentData.data);
          }
        }

        // Fetch dynamic FAQ
        const faqRes = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/pageFaq/getByUrlAndFaq/outstation/${cleanSlug}`
        );

        if (faqRes.ok) {
          const faqData = await faqRes.json();
          if (faqData.content && Array.isArray(faqData.content)) {
            setFaqContent(faqData.content);
          }
        }
      } catch (error) {
        console.error("Error fetching content or FAQ:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (cleanSlug) {
      fetchData();
    }
  }, [cleanSlug]);

  return (
    <>
      <div className="relative h-full md:h-98">

        {/* Full-screen background image */}
        <div className="absolute inset-0 -z-10">
          <Image
            src="/banner.jpg"
            alt='txigo-book-intercity-taxi-near-you'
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
                 Book Intercity Cab From {from} to {to}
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
          <section className="rounded-xl  md:mt-5 max-w-xs sm:max-w-md md:max-w-3xl mx-auto text-center flex items-center justify-center gap-1 md:gap-1">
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
      <CustomerReviewSlider page={"outstation-taxi"} />
      {/* Featured In Section - Always shown */}
      <section className="w-full mt-16 bg-gradient-to-r from-blue-50 to-indigo-50 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center rounded-2xl">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-8">
            <span className="relative inline-block">
              <span className="relative z-10">Featured In</span>
              <span className="absolute bottom-0 left-0 w-full h-2 bg-orange-200 z-0 opacity-70"></span>
            </span>
          </h2>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 mt-6">
            {[
              { src: "/business-standred.png", alt: "txigo-outstation-taxi-business-standard-media-coverage" },
              { src: "/mint.png", alt: "txigo-outstation-taxi-mint-media-coverage" },
              { src: "/hindustan-times.png", alt: "txigo-outstation-taxi-hindustan-times-media-coverage" }
            ].map((logo, i) => (
              <div
                key={i}
                className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <img
                  src={logo.src}
                  alt={`Featured in ${logo.alt}`}
                  className="h-16 md:h-20 object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Book Ajmer to Pushkar Taxi with Txigo
            </h2>
            <div className="mt-3 h-1 w-20 bg-orange-500 mx-auto"></div>
          </div>

          <div className="prose max-w-none mb-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              Book Ajmer to Pushkar Outstation Cabs with Driver – Safe & Reliable
            </h3>
            <p className="text-gray-600 mb-6">
              Txigo's outstation roundtrip cabs services from Ajmer to Pushkar are the perfect solution for a convenient and economical outstation journey from Ajmer to Pushkar. Enjoy the freedom of flexible travel, customize your itinerary as per your schedule, and explore hidden gems along the way with our safe and reliable cab service and top rated experienced Txigo Cab Drivers who are a Complete Tour Guide too.
            </p>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">Choose Txigo's Budget-Friendly Outstation Roundtrip Cabs</h4>
            <p className="text-gray-600 mb-6">
              Outstation Roundtrip cabs from Ajmer to Pushkar are ideal for travelers planning a return journey with doorstep pickup and drop-off—no need to book separate cabs for the return. Whether you're heading out for a spiritual retreat, sightseeing, or a quick weekend getaway, Txigo's roundtrip taxi ensures a stress-free, comfortable ride at competitive prices.
            </p>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">Txigo's Outstation Cab Fares from Ajmer to Pushkar</h4>
            <p className="text-gray-600 mb-4">
              Txigo's outstation cab fares from Ajmer to Pushkar are transparent and all-inclusive. Our pricing covers driver allowance, kms, hours, fuel charges, and excludes toll, state tax, GST only, with no hidden charges—what you see is what you pay.
            </p>

            <div className="overflow-x-auto mb-6">
              <table className="min-w-full border border-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Cab Type</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Fare (Starting from)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">AC Hatchbacks</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">₹12/km</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">AC Sedans</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">₹13.5/km</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">AC Premium SUVs</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">₹16/km</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">AC Tempo Travellers</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">₹26/km</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">Wide Range of Outstation Taxi Options with Txigo</h4>
            <p className="text-gray-600 mb-6">
              From compact hatchbacks for solo travelers or couples to spacious SUVs and tempo travellers for groups, Txigo's fleet for Ajmer to Pushkar outstation cabs is designed to cater to all types of travelers. Each vehicle is maintained to high standards for your safety and comfort.
            </p>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">Txigo's Outstation Taxi Service on Popular Routes</h4>
            <p className="text-gray-600 mb-6">
              Whether it's a serene journey to Pushkar or a scenic drive across Rajasthan, Txigo's outstation taxi services cover top routes with dependable roundtrip options at a budget friendly rate with free modification and choice of cabs for the long outstation trips.
            </p>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">Outstation Round-Trip Cabs from Ajmer to Pushkar</h4>
            <p className="text-gray-600 mb-6">
              Txigo's outstation cab rental package is ideal for travelers seeking a to-and-fro journey from Ajmer to Pushkar with the same cab and driver. You can pause for detours, visit local spots, and make multiple stops without any hassles.
            </p>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">Roundtrip Airport Taxi Services</h4>
            <p className="text-gray-600 mb-6">
              Need a ride to Ajmer Airport and back? Our roundtrip airport taxi service ensures timely pickups and stress-free travel, so you never miss a flight. There is free 60 minutes waiting time as complimentary too.
            </p>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">How to Book Outstation Roundtrip Cabs with Txigo?</h4>
            <ul className="list-disc pl-5 text-gray-600 mb-6">
              <li className="mb-2"><strong>Website Booking:</strong> Visit txigo.com to hire roundtrip cabs from Ajmer to Pushkar. Choose your car, add details, and confirm in seconds.</li>
              <li className="mb-2"><strong>Mobile App:</strong> Download Txigo's Android or iOS app for easy booking, real-time tracking, and exclusive discounts.</li>
              <li><strong>Call Support:</strong> Prefer to speak with someone? Call us at +91-9088485930 for 24x7 booking assistance.</li>
            </ul>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">Why Choose Txigo's Round-Trip Car Rental from Ajmer to Pushkar?</h4>
            <ul className="list-disc pl-5 text-gray-600 mb-6">
              <li className="mb-2"><strong>Safety First:</strong> All vehicles go through regular maintenance, and our drivers are thoroughly trained and background-verified.</li>
              <li className="mb-2"><strong>Clean & Well-Maintained Cabs:</strong> Travel comfortably in sanitized, modern vehicles.</li>
              <li className="mb-2"><strong>Transparent Pricing:</strong> All fares include tolls, taxes, fuel, and driver allowance. No hidden charges—ever.</li>
              <li className="mb-2"><strong>Expert Chauffeurs:</strong> Friendly, experienced, and professional drivers ensure a smooth and secure journey.</li>
              <li><strong>Flexible Itineraries:</strong> Make stops, detours, and spend time at local attractions as you wish.</li>
            </ul>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">Txigo's Premium Services for an Upgraded Experience</h4>
            <ul className="list-disc pl-5 text-gray-600 mb-6">
              <li className="mb-2"><strong>Cabs with Luggage Carriers:</strong> Carry your belongings comfortably and securely.</li>
              <li className="mb-2"><strong>Language-Fluent Drivers:</strong> Our chauffeurs speak your preferred language for smoother communication.</li>
              <li className="mb-2"><strong>VIP-Assisted Pickups:</strong> Enjoy luxury pickup services from hotels, homes, or stations.</li>
              <li className="mb-2"><strong>New Car Promise:</strong> Ride in the latest models equipped with all modern comforts.</li>
              <li><strong>Pet-Friendly Cabs:</strong> Travel with your furry companions stress-free with our pet-friendly ride options.</li>
            </ul>

            <h4 className="text-xl font-semibold text-gray-800 mb-2">About Txigo Outstation Cabs</h4>
            <p className="text-gray-600 mb-6">
              Txigo is your trusted travel partner for chauffeur-driven outstation cab services across Ajmer and beyond. With a strong commitment to safety, transparency, and comfort, we serve thousands of travelers with seamless roundtrip experiences.
            </p>
          </div>

          <div className="mt-8">
            <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
              Frequently Asked Questions – Ajmer to Pushkar Round-Trip Cabs with Txigo
            </h3>

            <div className="space-y-3">
              <div className="border-b border-gray-200 pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">How do I book a round-trip cab from Ajmer to Pushkar with Txigo?</h4>
                <p className="text-gray-600">You can book through our website, mobile app, or by calling our customer support number.</p>
              </div>
              <div className="border-b border-gray-200 pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">Can I make stops during the trip?</h4>
                <p className="text-gray-600">Yes, you can. Enjoy the flexibility to visit temples, ghats, or cafes along the route.</p>
              </div>
              <div className="border-b border-gray-200 pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">Are there any hidden costs in the fare?</h4>
                <p className="text-gray-600">No. Our roundtrip cab fares are transparent and inclusive of all charges—no hidden fees.</p>
              </div>
              <div className="border-b border-gray-200 pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">Are Txigo round-trip cabs suitable for airport transfers?</h4>
                <p className="text-gray-600">Absolutely. Whether it's Ajmer Airport or station, our roundtrip taxis are perfect for timely, hassle-free transfers.</p>
              </div>
              <div className="border-b border-gray-200 pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">Do you offer doorstep pickup and drop-off?</h4>
                <p className="text-gray-600">Yes, we provide home-to-destination pickup and drop services from Ajmer to Pushkar and back.</p>
              </div>
              <div className="border-b border-gray-200 pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">What vehicle options are available?</h4>
                <p className="text-gray-600">Txigo offers hatchbacks, sedans, SUVs, tempo travellers, and more—perfect for all group sizes and budgets.</p>
              </div>
              <div className="border-b border-gray-200 pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">What's your cancellation policy?</h4>
                <p className="text-gray-600">Cancel up to 24 hours before the trip for a refund request which if approved gets reflected in your wallet. For cancellations within 24 hours, standard charges apply.</p>
              </div>
              <div className="border-b border-gray-200 pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">Can I request a cab with a luggage carrier?</h4>
                <p className="text-gray-600">Yes, cabs with luggage carriers are available on request. This is ideal for travelers with extra or oversized baggage.</p>
              </div>
              <div className="border-b border-gray-200 pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">Are pets allowed in Txigo cabs?</h4>
                <p className="text-gray-600">Yes, we offer pet-friendly cabs upon request. Just mention it while booking, and we'll ensure a comfortable ride for you and your furry friend. A small pet cleaning surcharge may apply.</p>
              </div>
              <div className="pb-3">
                <h4 className="font-semibold text-lg text-gray-800 mb-1">Can I choose a driver who speaks my preferred language?</h4>
                <p className="text-gray-600">Yes, Txigo offers language-fluent drivers (like Hindi, English, or regional dialects) as an optional add-on. Let us know your language preference during booking for a more personalized experience.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Show custom content sections if they exist */}
      {pageContent?.content && pageContent.content.length > 0 && (
        <section className="bg-gradient-to-b from-gray-50 to-white py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                {from} to {to} Cab Service
              </h2>
              <div className="mt-4 h-1 w-20 bg-orange-500 mx-auto"></div>
            </div>

            <div className="space-y-12">
              {pageContent.content.map((item, index) => (
                <div
                  key={item._id}
                  className={`relative p-8 rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl ${index % 2 === 0
                    ? 'bg-white border-l-4 border-orange-500'
                    : 'bg-gray-50 border-l-4 border-blue-500'
                    }`}
                >
                  <div className="absolute -top-4 -left-4 h-8 w-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-4">
                    {item.title}
                  </h3>
                  <div
                    className="prose prose-lg text-gray-600"
                    dangerouslySetInnerHTML={{ __html: item.description.replace(/\n/g, '<br />') }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}


      {/* Useful Links Section - Simplified styling */}
      <section className="py-10">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-semibold mb-6 border-t border-b border-gray-300 py-4">
            Useful Links for Cab Booking
          </h2>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-blue-600 font-medium">
            {/* First Column */}
            <li>
              <a href="/" className="hover:underline">Homepage</a>
            </li>
            <li>
              <a href="/outstation-cab" className="hover:underline">Book an Outstation Cab</a>
            </li>
            <li>
              <a href="/local-car-rental" className="hover:underline">Book a Local Hourly Rental</a>
            </li>

            {/* Second Column */}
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
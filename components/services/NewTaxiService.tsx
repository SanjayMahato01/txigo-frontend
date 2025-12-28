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

export default function TaxiServiceCabPage() {
  const params = useParams();

  const routeSlug = params?.slug
  const [pageContent, setPageContent] = useState<PageContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [faqContent, setFaqContent] = useState<{ title: string; description: string }[]>([]);

  // Extract and format city names from the slug
  const getFormattedCities = () => {
    if (!routeSlug || !routeSlug[0]) return { from: '', to: '' };

    const slug = routeSlug[0] as string;
    // Remove '-taxi-taxiService' from the end if present
    const cleanSlug = slug.replace(/-taxiservice$/, '');
    // Split into from and to cities

    const [fromPart, toPart] = cleanSlug.split('-to-');

    const from = fromPart; // Everything before 'to'
    const to = toPart?.split('-')[0];

    const formatCityName = (city: string) => {
      if (!city) return '';
      // Replace hyphens with spaces and capitalize each word
      return city.replace(/-taxi-service/g, ' ')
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
          `${process.env.NEXT_PUBLIC_baseURL}/api/page-content/check?pageName=taxiService&url=${cleanSlug}`
        );

        if (contentRes.ok) {
          const contentData = await contentRes.json();
          if (contentData.success && contentData.data) {
            setPageContent(contentData.data);
          }
        }

        // Fetch dynamic FAQ
        const faqRes = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/pageFaq/getByUrlAndFaq/taxiService/${cleanSlug}`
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

      <div className="relative h-full md:h-100">

        {/* Full-screen background image */}
        <div className="absolute inset-0 -z-10">
          <Image
            src="/banner.jpg"
            alt={`txigo-book-taxi-service-near-you`}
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
                {from} to {to} Taxi Service at Best Discounted Rates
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
          <section className="rounded-xl  md:mt-5  max-w-xs sm:max-w-md md:max-w-3xl mx-auto text-center flex items-center justify-center gap-1 md:gap-1">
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
      <CustomerReviewSlider page="taxi-service" />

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
              { src: "/business-standred.png", alt: "txigo-texi-service-business-standard-media-coverage" },
              { src: "/mint.png", alt: "txigo-taxi-service-mint-media-coverage" },
              { src: "/hindustan-times.png", alt: "txigo-taxi-service-hindustan-times-media-coverage" }
            ].map((logo, i) => (
              <div
                key={i}
                className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <img
                  src={logo.src}
                  alt={`${logo.alt}`}
                  className="h-16 md:h-20 object-contain"
                />
              </div>
            ))}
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

      <section className="bg-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Book {from} to {to} Taxi with Txigo
            </h2>
            <div className="mt-3 h-1 w-20 bg-orange-500 mx-auto"></div>
          </div>

          <div className="prose max-w-none">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              {from} to {to} Cabs
            </h3>
            <p className="text-gray-600 mb-6">
              Txigo has established itself as a trusted name in the chauffeur-driven car rental industry for over 12 years, offering reliable and timely cab services across major Indian cities. Our mission is to provide customers with safe, professional, and efficient travel experiences. With a broad selection of vehicle options, you can easily book your preferred {from} to {to} cab through our seamless online platform at Txigo.com.
            </p>

            <p className="text-gray-600 mb-6">
              We aim to deliver a comfortable and memorable journey by offering top-notch {from} to {to} taxi services. All our vehicles are well-maintained and come with courteous, trained drivers to ensure your road trip is pleasant and stress-free. As one of the leading taxi service providers in India, Txigo provides a cost-effective, dependable alternative for both one-way and round-trip travel from {from} to {to}.
            </p>

            <h3 className="text-2xl font-bold text-gray-800 mb-4 mt-8">
              Traveling from {from} to {to} by Car
            </h3>
            <p className="text-gray-600 mb-6">
              The drive from {from} to {to} is smooth and can be completed efficiently with a reliable cab. You can take breaks at your convenience to stretch, grab a bite, or enjoy scenic views. Opting for an {from} to {to} car hire not only gives you flexibility but also enhances your travel experience with the comfort and privacy of a personal car.
            </p>

            <h3 className="text-2xl font-bold text-gray-800 mb-4 mt-8">
              {from} to {to} Car Rental Options
            </h3>
            <p className="text-gray-600 mb-4">
              With Txigo, you have access to a variety of car models to match your travel needs and group size. Our fleet includes economy cars like the Tata Indica, family sedans like the Toyota Etios, and spacious options like the Toyota Innova. Choose from hatchbacks, sedans, MUVs, and luxury vehicles to ensure your {from} to {to} taxi ride fits your budget and comfort level.
            </p>

            <div className="overflow-x-auto mb-8">
              <table className="min-w-full border border-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Cabs</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Passenger Capacity</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Ideal For</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Tata Indica</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">4</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Budget Travelers</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Toyota Etios</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">4</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Small Families</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Toyota Innova</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">6/7</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Large Groups</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-gray-600 mb-8">
              Our polite and professional drivers, along with competitive rates, ensure that your journey is not only safe but enjoyable. For inquiries, feel free to call us at 9088485930.
            </p>

            <h3 className="text-2xl font-bold text-gray-800 mb-4 mt-8">
              {from} to {to} Taxi Packages
            </h3>
            <p className="text-gray-600 mb-4">
              Planning a multi-day or extended trip? Choose a customizable {from} to {to} taxi rental package from Txigo. We offer both one-way and round-trip packages at transparent, affordable rates. Our pricing includes all essential components—so you'll never face unexpected charges. Select from a wide range of vehicles, and let us tailor the package to meet your schedule and budget.
            </p>
            <p className="text-gray-600 mb-8">
              Once your booking is confirmed, detailed trip information and fare breakdown will be shared with you. Txigo is committed to keeping {from} to {to} taxi fares reasonable and clearly communicated.
            </p>

            <h3 className="text-2xl font-bold text-gray-800 mb-4 mt-8">
              Taxi Fare from {from} to {to}
            </h3>
            <p className="text-gray-600 mb-4">
              At Txigo, we believe in fair and upfront pricing. Below is a simplified breakdown of our fare structure:
            </p>

            <div className="overflow-x-auto mb-4">
              <table className="min-w-full border border-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Fare Category</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Base Fare</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Covers fuel and car maintenance for a fixed distance/duration</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Driver Allowance</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">Driver's daily expenses (food, lodging) calculated per day</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">GST</td>
                    <td className="px-4 py-2 text-sm text-gray-700 border-b">5% tax (2.5% CGST + 2.5% SGST)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 className="text-lg font-semibold text-gray-800 mb-2">Additional Charges May Apply:</h4>
            <ul className="list-disc pl-5 text-gray-600 mb-8">
              <li className="mb-1">Night travel (10 PM to 6 AM)</li>
              <li className="mb-1">Extra distance beyond the agreed kilometers</li>
              <li>Extra hours of car usage</li>
            </ul>

            <p className="text-gray-600 mb-8">
              We do not impose hidden fees. For more information or queries regarding the fare, call 9088485930—our support team is available 24/7.
            </p>

            <h3 className="text-2xl font-bold text-gray-800 mb-4 mt-8">
              Txigo App – Book {from} to {to} Taxi Services Instantly
            </h3>
            <p className="text-gray-600 mb-4">
              For a quick and smooth cab booking experience, download the Txigo app from the Google Play Store. Book a ride in less than 30 seconds for outstation trips, airport transfers, or local city rides.
            </p>

            <h4 className="text-lg font-semibold text-gray-800 mb-2">Why Use the Txigo App?</h4>
            <ul className="list-disc pl-5 text-gray-600 mb-8">
              <li className="mb-1">Exclusive App Offers – Access app-only deals and seasonal discounts.</li>
              <li className="mb-1">Live Driver Tracking – Get real-time updates on your cab's location.</li>
              <li className="mb-1">Inspiring Travel Content – Explore curated road trip ideas and destination guides.</li>
              <li className="mb-1">All-in-One Booking Hub – Manage, reschedule, or cancel bookings with ease.</li>
              <li>Faster Bookings – Save time and book trips instantly.</li>
            </ul>

            <div className="mt-8">
              <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
                Frequently Asked Questions
              </h3>

              <div className="space-y-3">
                {[
                  {
                    title: `Why should I book a taxi from ${from} to ${to} with Txigo?`,
                    description: `Booking a taxi ensures a hassle-free and safe journey, with pickup and drop at your doorstep. Txigo provides clean, sanitized cars and professional drivers so you can sit back and enjoy the ride.`
                  },
                  {
                    title: `How can I book a Txigo taxi service from ${from} to ${to}?`,
                    description: `You can book via our website, mobile app, or by calling our customer care at 09088485930.`
                  },
                  {
                    title: `Is one-way taxi booking services available for this route?`,
                    description: `Yes, Txigo offers both one-way and round-trip taxi booking services. Pay only for the service you use.`
                  },
                  {
                    title: `Can I book a cab for the return trip from ${to} to ${from}?`,
                    description: `Absolutely. We offer flexible online roundtrip cab booking options too for ${to} to ${from} as well.`
                  },
                  {
                    title: `What types of cars are available for booking?`,
                    description: `Choose from a wide fleet including hatchbacks, sedans, SUVs, and MUVs, travellers and mini buses.`
                  },
                  {
                    title: `Can I choose the car model I want?`,
                    description: `Yes, you can select a vehicle that suits your travel needs and group size during booking.`
                  },
                  {
                    title: `How do I travel from ${from} Airport to ${to}?`,
                    description: `Book a Txigo airport cab directly from the terminal. Enjoy a safe, affordable ride with fixed rates. For bookings, call 09088485930 or email us at support@txigo.com.`
                  }
                ].map((faq, index) => (
                  <div key={index} className="border-b border-gray-200 pb-3 last:border-0 last:pb-0">
                    <h4 className="font-semibold text-lg text-gray-800 mb-1">{faq.title}</h4>
                    <p className="text-gray-600">{faq.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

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
              <a href="/taxi-service" className="hover:underline">Book an taxiService Cab</a>
            </li>
            <li>
              <a href="/local-car-rental" className="hover:underline">Book a Local Hourly taxiService</a>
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
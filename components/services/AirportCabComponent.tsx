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



export default function AirportCabPage() {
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
    const cleanSlug = slug.replace(/-airport$/, '');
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
          `${process.env.NEXT_PUBLIC_baseURL}/api/page-content/check?pageName=airport&url=${cleanSlug}`
        );

        if (contentRes.ok) {
          const contentData = await contentRes.json();
          if (contentData.success && contentData.data) {
            setPageContent(contentData.data);
          }
        }

        // Fetch dynamic FAQ
        const faqRes = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/pageFaq/getByUrlAndFaq/airport/${cleanSlug}`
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
      <div className="relative h-full md:h-99">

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
                 Book Airport Taxi from  {from} to {to}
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
      <CustomerReviewSlider page="airport-taxi" />
      {/* Featured In Section - Always shown */}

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

      {/* Show custom content sections if they exist */}
      {pageContent?.content && pageContent.content.length > 0 ? (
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
      ) : (
        <section className="bg-white py-10">
          <div className="max-w-4xl mx-auto px-4">
            {/* Header Section */}
            <div className="mb-8">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
                Ambala to Kalka Airport Taxi by Txigo – Reliable, Affordable & On-Time
              </h1>
              <p className="text-gray-600 mb-6">
                Make your travel from Ambala to Kalka Airport seamless with Txigo Airport Cabs. Whether you're heading out for business or vacation, enjoy a smooth, on-time ride with verified chauffeurs, sanitized vehicles, and transparent fares. Txigo brings you reliable airport taxi service that's professional, budget-friendly, and stress-free.
              </p>

              <div className="bg-blue-50 p-6 rounded-lg mb-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Go-To Taxi Service from Ambala to Kalka Airport</h2>
                <p className="text-gray-600 mb-4">
                  Txigo offers comfortable and affordable Ambala to Kalka Airport taxi service with various cab options to fit your needs:
                </p>
                <ul className="list-disc pl-5 text-gray-600 space-y-1">
                  <li>Solo or duo? Choose our AC Sedan.</li>
                  <li>Travelling with family or friends? Pick a spacious SUV.</li>
                  <li>Prefer extra comfort? Ride in our Premium SUVs for added luxury.</li>
                </ul>
                <p className="text-gray-600 mt-3">
                  No matter the need, we ensure timely pickup, courteous drivers, and a hassle-free journey from Ambala to Kalka Airport.
                </p>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Ambala to Kalka Airport Taxi Fare</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
                  <thead className="bg-blue-100 text-gray-700 text-sm uppercase">
                    <tr>
                      <th className="py-3 px-6 text-left">Cab Type</th>
                      <th className="py-3 px-6 text-left">Fare (Starting From)</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-700 text-sm divide-y divide-gray-200">
                    <tr className="hover:bg-gray-50">
                      <td className="py-3 px-6">AC Sedan</td>
                      <td className="py-3 px-6">₹31/km</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="py-3 px-6">AC SUV/MUV</td>
                      <td className="py-3 px-6">₹60/km</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="py-3 px-6">Premium SUV</td>
                      <td className="py-3 px-6">₹75/km</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-green-600 mt-2 flex items-center">
                <span className="mr-2">✓</span> No hidden charges | Transparent billing | Prepaid & fixed pricing
              </p>
            </div>

            {/* Why Choose Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Why Book Ambala to Kalka Airport Taxi with Txigo?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  "On-Time Pickups – Never worry about missing your flight",
                  "Courteous Drivers – Trained, uniformed professionals for safe travel",
                  "Clean, Luggage-Friendly Cabs – Sanitized vehicles with ample space",
                  "Pet-Friendly Rides – Bring your furry friends along comfortably",
                  "No Surge Fare – Enjoy fixed pricing with no last-minute hikes",
                  "Custom Stops Allowed – Modify stops during the journey as needed"
                ].map((item, index) => (
                  <div key={index} className="flex items-start">
                    <span className="text-green-500 mr-2 mt-1">✓</span>
                    <span className="text-gray-600">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Booking Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">How to Book Txigo Cabs from Ambala to Kalka Airport</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    title: "Online Booking via Txigo Website",
                    content: "Visit https://www.txigo.com, select your pickup & drop, choose the cab, and confirm your ride for Ambala to Kalka cab route."
                  },
                  {
                    title: "Book Kalka to Ambala online taxi services via Txigo App",
                    content: "Download the Txigo App (Android & iOS) to book rides, track drivers, and unlock app-only discounts."
                  },
                  {
                    title: "Call Us to book Ambala to Kalka Airport Taxi",
                    content: "Dial +91-9088485930 for 24/7 customer support and instant bookings."
                  }
                ].map((item, index) => (
                  <div key={index} className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">{item.title}</h3>
                    <p className="text-gray-600">{item.content}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Flexible Options */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Flexible Options for Your Airport Ride</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  {
                    title: "One-Way Transfers",
                    content: "Pre-book a smooth and punctual one-way ride from Ambala to Kalka Airport."
                  },
                  {
                    title: "Round Trip",
                    content: "Coming back the same day? Choose our round-trip package for convenience and savings."
                  },
                  {
                    title: "Hourly Rentals",
                    content: "Want to stop along the way or explore a bit? Use our local rental packages by hour/km."
                  }
                ].map((item, index) => (
                  <div key={index} className="border border-gray-200 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">{item.title}</h3>
                    <p className="text-gray-600">{item.content}</p>
                  </div>
                ))}
              </div>
            </div>

            <h3 className="text-xl font-medium mt-8 mb-4">Ambala to Kalka by Car</h3>

            <p className="mb-4">
              The distance from Ambala to Kalka can be covered in optimal time with the help of a taxi service. Your journey will be comfortable, and you can take short breaks anytime along the way.
            </p>

            <p className="mb-4">
              We also offer seasonal and holiday discounts. Enjoy excellent deals and travel at the most affordable fares.
            </p>

            <p className="mb-6">
              With our user-friendly website, you can book your taxi online in a few simple steps and enjoy hassle-free service.
            </p>

            {/* About Section */}
            <div className="mb-8 bg-blue-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">About Txigo Airport Cabs</h2>
              <p className="text-gray-600">
                With a growing footprint across 2500+ cities, Txigo is redefining the way India travels. Our Ambala to Kalka Airport taxi service is designed to deliver punctuality, professionalism, and peace of mind—every time you book.
              </p>
            </div>

            {/* FAQs Section */}
            <h3 className="text-xl font-medium mb-4">FAQs – Ambala to Kalka Airport Cab Service</h3>

            <div className="space-y-4 mb-8">
              {[
                {
                  question: "Can I Book Kalka Airport from Ambala taxi in advance?",
                  answer: "Txigo ensures you reach in time via the best route so provides advance booking from Kalka Airport to Ambala. You can book 90 days prior to your date as there is Free Modification for Pre Schedule rides."
                },
                {
                  question: "Can I pre-book my cab at midnight or early morning?",
                  answer: "Yes. Txigo offers 24x7 booking and service for all airport routes."
                },
                {
                  question: "Are your cabs sanitized and safe?",
                  answer: "All Txigo cabs are thoroughly cleaned and sanitized before every trip."
                },
                {
                  question: "Do you offer airport meet & greet?",
                  answer: "Yes, our driver can wait at the terminal with a placard if you're being picked up from Kalka Airport."
                },
                {
                  question: "Can I travel with pets from Ambala to Kalka Airport?",
                  answer: "Absolutely! We offer pet-friendly airport taxis with trained chauffeurs."
                },
                {
                  question: "Can I cancel the trip last minute?",
                  answer: "Cancel up to 24 hours in advance for a full wallet refund. Last-minute cancellations may incur a nominal fee."
                }
              ].map((faq, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <p className="font-medium mb-1">{faq.question}</p>
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Useful Links Section - Simplified styling */}
      <section className="pb-5">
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
              <a href="/outstation-taxi" className="hover:underline">Book an Outstation Cab</a>
            </li>
            <li>
              <a href="/airport-taxi" className="hover:underline">Book a Local Hourly airport</a>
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
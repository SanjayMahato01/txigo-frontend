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

export default function TempoTravellerCabPage() {
  const params = useParams();
  const routeSlug = params?.slug;
  const [pageContent, setPageContent] = useState<PageContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [faqContent, setFaqContent] = useState<{ title: string; description: string }[]>([]);
  const [price, setPrice] = useState("3501")

  useEffect(() => {
    const price = sessionStorage.getItem('price')

    if (price) {
      setPrice(price)
    }
  }, [])

  // Extract and format city names from the slug
  const getFormattedCities = () => {
    if (!routeSlug || !routeSlug[0]) return { from: '', to: '' };

    const slug = routeSlug[0] as string;
    // Remove '-taxi-tempotraveller' from the end if present
    const cleanSlug = slug.replace(/-tempotraveller$/, '');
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
          `${process.env.NEXT_PUBLIC_baseURL}/api/page-content/check?pageName=tempoTraveller&url=${cleanSlug}`
        );

        if (contentRes.ok) {
          const contentData = await contentRes.json();
          if (contentData.success && contentData.data) {
            setPageContent(contentData.data);
          }
        }

        // Fetch dynamic FAQ
        const faqRes = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/pageFaq/getByUrlAndFaq/tempoTraveller/${cleanSlug}`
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
             alt="txigo-book-tempo-trveller-near-you"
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
                 Rent a Tempo Traveler from {from} to {to}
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
      <CustomerReviewSlider page="tempo-traveller" />
      {/* Featured In Section - Always shown */}
      <section className="w-full mt-12">
        <div className="w-[70%] max-w-screen-xl mx-auto text-center rounded-xl px-4 py-6 bg-white border border-blue-500 shadow-[0_0_35px_8px_rgba(59,130,246,0.6)]">
          <h2 className="text-3xl font-semibold text-gray-800 mb-6 pb-2 border-t-4 border-b-4 border-blue-500 inline-block px-6">
            Featured In
          </h2>

          <div className="flex flex-wrap justify-center items-center gap-6 mt-4">
            <img
              src="/business-standred.png"
              alt="txigo-tempo-traveller-business-standard-media-coverage"
              className="h-24 md:h-28 object-contain px-2"
            />
            <img
              src="/mint.png"
              alt="txigo-tempo-traveller-mint-media-coverage"
              className="h-20 md:h-24 object-contain px-2"
            />
            <img
              src="/hindustan-times.png"
              alt="txigo-tempo-traveller-hindustan-times-media-coverage"
              className="h-24 md:h-28 object-contain px-2"
            />
          </div>
        </div>
      </section>

      {/* Show custom content sections if they exist */}
      {/* {pageContent?.content && pageContent.content.length > 0 && (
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
      )} */}



      {/* FAQ Section - Always shown with reduced spacing */}
      <section className="bg-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Book {from} to {to}  Tempo Traveller with Txigo
            </h2>
            <div className="mt-3 h-1 w-20 bg-orange-500 mx-auto"></div>
          </div>

          <div className="mt-8">
            <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
              Book {from} to {to} Tempo Traveller
            </h3>

            <div className="mb-8 text-gray-700 space-y-6">
              <p>
                Traveling from {from} to {to} with a group? Whether it's a family outing, wedding function, pilgrimage, or corporate event, booking a <strong>Tempo Traveller with Our Company guarantees a convenient and comfortable ride</strong>. Our reliable service ensures timely pickups, experienced drivers, and well-maintained vehicles that prioritize your safety and comfort. The distance of approximately 60 km is best covered in a spacious Tempo Traveller that allows you to relax, bond with fellow travelers, and enjoy a hassle-free ride. With Our Company, you also get the benefit of competitive pricing, multiple seating options, and on-demand customizations to suit your travel needs.
              </p>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="text-xl font-semibold text-gray-900 mb-3">Book {from} to {to} Tempo Traveller for Group Travel</h4>
                <p>
                  Traveling in a group doesn't need to be stressful. With Our Company's Tempo Traveller rental, your group journey from {from} to {to} becomes a smooth, coordinated experience. No need to split into multiple vehicles or worry about logistics—our spacious travellers come with ample seating and storage space to accommodate everyone comfortably. Be it a family reunion, friends' trip, school excursion, or a team outing, Our Company's vehicles are perfect for all kinds of group travel. Enjoy features like reclining seats, A/C, and music systems that make your journey enjoyable and convenient. Plus, with Our Company's transparent billing, you always know exactly what you're paying for.
                </p>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="text-xl font-semibold text-gray-900 mb-3">Tempo Traveller Hire for Railway Station Transfers from {from} to {to}</h4>
                <p>
                  Catching a train or arriving at {from} railway stations? Let Our Company handle your station transfers. We offer reliable Tempo Traveller hire for railway transfers from {from} to {to}, ideal for groups with heavy luggage or tight schedules. Our drivers ensure timely arrivals, assist with loading and unloading luggage, and navigate traffic efficiently. Whether you need early morning pickups or late-night drop-offs, Our Company provides round-the-clock service so you never miss a connection. Our vehicles are spacious and sanitized, offering a safe and comfortable transfer experience for every passenger.
                </p>
              </div>

              <div>
                <h4 className="text-xl font-semibold text-gray-900 mb-3">Rent Our Company Tempo Traveller from {from} to {to} for Every Event</h4>
                <p>
                  Our Company offers customizable Tempo Traveller rental services from {from} to {to} for a wide range of events and occasions. We understand that each journey has a unique purpose, so we tailor our services to match your event type, schedule, and group size. Be it a wedding, pilgrimage, or corporate trip, we ensure reliable, safe, and coordinated transportation for all participants.
                </p>

                <div className="mt-4 space-y-4">
                  <div>
                    <h5 className="font-semibold text-gray-900">Weddings</h5>
                    <p>
                      Weddings involve complex logistics, and group transportation is often a challenge. With Our Company's Tempo Travellers, you can ensure guests travel together in comfort and style. Whether it's shuttling guests from {from} to the wedding venue in {to} or arranging multiple trips for different events like Mehendi, Sangeet, or Reception, we've got you covered. Our punctual service and courteous chauffeurs help keep everything running smoothly on your big day.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-semibold text-gray-900">Corporate Events and Employee Transportation</h5>
                    <p>
                      Managing transportation for a corporate retreat, training session, or business meeting? Our Company offers professional and punctual Tempo Traveller rentals for corporate needs. Our vehicles come with comfortable seating and air-conditioning—perfect for employee commutes or team outings. Companies can also hire our services for daily pick-ups and drop-offs between {from} and {to}, ensuring reliable transport for their staff.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-semibold text-gray-900">Pilgrimages</h5>
                    <p>
                      {to} is close to several religious spots and temples. If you're planning a pilgrimage tour from {from}, Our Company provides comfortable and spiritual travel solutions. Our drivers are familiar with routes to temples and holy sites, and the journey becomes a serene experience with well-maintained interiors and soothing travel amenities. We also accommodate special needs like flexible breaks, food stops, and senior-friendly travel options.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="text-xl font-semibold text-gray-900 mb-3">Tempo Traveller and Minibus Rental Fares from {from} to {to}</h4>
                <p>
                  At Our Company, we understand that cost matters. That's why we offer transparent and competitive pricing for our Tempo Traveller and Minibus rentals. Our fares from {from} to {to} vary based on vehicle type, duration of usage, distance, and any customizations required. For example, a 9-seater Tempo Traveller may start around ₹15/km, while a 16-seater could range from ₹18–₹22/km depending on the amenities provided.
                </p>
                <p className="mt-2">
                  We also offer fixed package rates for one-way or round-trip journeys, ideal for weddings, day trips, or events. There are no hidden charges—what you see is what you pay. For the most accurate fare, contact our customer support or request a quick quote through our website or app.
                </p>
              </div>

              <div>
                <h4 className="text-xl font-semibold text-gray-900 mb-3">Amenities in a Tempo Traveller on Rent from {from} to {to}</h4>
                <p>Every Our Company Tempo Traveller is designed to make your journey as comfortable as possible. We pay attention to the small details that make a big difference:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Push-back and Recliner Seats for fatigue-free travel</li>
                  <li>Air Conditioning/Heating depending on season and preference</li>
                  <li>Ample Legroom and Headspace for comfortable seating</li>
                  <li>Music System and Speakers for entertainment during the journey</li>
                  <li>Mobile Charging Ports (available in select models)</li>
                  <li>Large Boot Space for storing luggage and gear</li>
                  <li>Curtains and Tinted Windows for privacy and protection from sun</li>
                  <li>Well-sanitized Interiors ensuring hygiene and cleanliness</li>
                </ul>
                <p className="mt-3">These features make Our Company Tempo Travellers ideal for long journeys, events, or multiple-day travel.</p>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="text-xl font-semibold text-gray-900 mb-3">Why Rent Tempo Travellers and Minibus from {from} to {to} with Our Company?</h4>
                <p>Choosing Our Company for your {from} to {to} travel means choosing reliability, professionalism, and comfort. We focus on delivering quality service with every ride, making sure your trip is safe and enjoyable.</p>

                <div className="mt-4 space-y-4">
                  <div>
                    <h5 className="font-semibold text-gray-900">Affordability and Comfort</h5>
                    <p>We combine competitive rates with high standards of comfort. Unlike traditional cabs or public buses, our Tempo Travellers offer personalized service, flexible stops, and onboard amenities—all without breaking the bank.</p>
                  </div>

                  <div>
                    <h5 className="font-semibold text-gray-900">Flexible Itineraries</h5>
                    <p>Need to stop at multiple places on the way? Want to set your own schedule? With Our Company, you can. We offer full itinerary customization so your group can explore, rest, or attend events without worrying about rigid timelines.</p>
                  </div>

                  <div>
                    <h5 className="font-semibold text-gray-900">Wide Range of Traveller Seating Options</h5>
                    <p>Whether you're a small group of 8 or a large team of 20, we have the right vehicle for you. Our fleet includes 9, 12, 16, and 20-seater Tempo Travellers, as well as minibuses, ensuring everyone gets the right amount of space and comfort.</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xl font-semibold text-gray-900 mb-3">Other Traveller Services by Our Company</h4>
                <p>Our Company offers more than just {from} to {to} travel. Our services are spread across multiple cities and occasions:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Outstation Tempo Traveller Rentals for long-distance trips</li>
                  <li>Airport Transfers to and from major airports like IGI Delhi and Lucknow</li>
                  <li>Local City Sightseeing packages with experienced drivers</li>
                  <li>Corporate Travel Solutions with monthly or long-term rental plans</li>
                  <li>Event-specific Rentals for exhibitions, conventions, and group tours</li>
                </ul>
                <p className="mt-3">Our commitment to quality and consistency sets us apart in the travel industry.</p>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
              Frequently Asked Questions
            </h3>

            <div className="space-y-3">
              {(faqContent.length > 0 ? faqContent : [
                {
                  title: `How can I book a cab from ${from} to ${to}?`,
                  description: "You can book online through the website or the Our Company app. You can also call us at 9088485930.",
                },
                {
                  title: "Do I have to pay full charges or is one-way available?",
                  description: "Yes, we offer one-way cab bookings. You only pay for the one-side journey.",
                },
                {
                  title: "Can I pick a specific car model?",
                  description: "Yes, you can choose the type of car that suits your needs.",
                },
                {
                  title: `How do I get from ${from} airport to ${to}?`,
                  description: `You can book a cab from the airport directly to ${to}. Just call 9088485930.`,
                },
                {
                  title: `How long does it take to travel from ${from} to ${to} by Tempo Traveller?`,
                  description: "The journey usually takes around 2 to 3 hours, depending on traffic and road conditions."
                },
                {
                  title: `Are there Tempo Travellers available for same-day return trips from ${from} to ${to}?`,
                  description: "Yes, we offer both one-way and same-day return packages at competitive prices."
                },
                {
                  title: `Can we make stops along the way from ${from} to ${to}?`,
                  description: "Absolutely. You can customize your route and schedule to include rest stops, sightseeing, or food breaks."
                },
                {
                  title: "Is there an option to rent a Tempo Traveller with AC?",
                  description: "Yes, all our Tempo Travellers are available with air-conditioning. Non-AC models can also be provided on request."
                },
                {
                  title: "How do I make an online booking of Traveller and Minibus with Our Company?",
                  description: "You can book traveller and minibus in any parts of India online directly through our website, mobile app, or by calling our customer care team. A few simple details, advance for reservation and your ride is confirmed."
                }
              ]).map((faq, index) => (
                <div key={index} className="border-b border-gray-200 pb-3 last:border-0 last:pb-0">
                  <h4 className="font-semibold text-lg text-gray-800 mb-1">{faq.title}</h4>
                  <p className="text-gray-600">{faq.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* Useful Links Section - Simplified styling */}
      <section className="">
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
              <a href="/book-tempoTraveller-cab" className="hover:underline">Book an tempoTraveller Cab</a>
            </li>
            <li>
              <a href="/book-local-rental" className="hover:underline">Book a Local Hourly Rental</a>
            </li>

            {/* Second Column */}
            <li>
              <a href="/reviews" className="hover:underline">Reviews & Testimonials</a>
            </li>
            <li>
              <a href="/oneway-cabs" className="hover:underline">Book Oneway Cabs</a>
            </li>
            <li>
              <a href="/about-us" className="hover:underline">Our Company</a>
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}
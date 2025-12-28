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


export default function RentalCabPage() {
  const params = useParams();
  const routeSlug = params?.slug;
  const [pageContent, setPageContent] = useState<PageContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [faqContent, setFaqContent] = useState<{ title: string; description: string }[]>([]);
  const [price ,setPrice] = useState("2300")
  // Extract and format city names from the slug
  const getFormattedCities = () => {
    if (!routeSlug || !routeSlug[0]) return { from: '', to: '' };

    const slug = routeSlug[0] as string;
    // Remove '-taxi-rental' from the end if present
    const cleanSlug = slug.replace(/-rental$/, '');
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
          `${process.env.NEXT_PUBLIC_baseURL}/api/page-content/check?pageName=rental&url=${cleanSlug}`
        );

        if (contentRes.ok) {
          const contentData = await contentRes.json();
          if (contentData.success && contentData.data) {
            setPageContent(contentData.data);
          }
        }

        // Fetch dynamic FAQ
        const faqRes = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/pageFaq/getByUrlAndFaq/rental/${cleanSlug}`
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

  useEffect(()=>{
   const price = sessionStorage.getItem('price')

   if(price) {
      setPrice(price)
   }
  },[])

  return (
    <>
         <div className="relative h-full md:h-99">
      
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
                         {from} to {to} Car Rental with Driver 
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
      <CustomerReviewSlider page="local-car-rental" />
      {/* Featured In Section - Always shown */}
      <section className="w-full mt-12">
        <div className="w-[70%] max-w-screen-xl mx-auto text-center rounded-xl px-4 py-6 bg-white border border-blue-500 shadow-[0_0_35px_8px_rgba(59,130,246,0.6)]">
          <h2 className="text-3xl font-semibold text-gray-800 mb-6 pb-2 border-t-4 border-b-4 border-blue-500 inline-block px-6">
            Featured In
          </h2>

          <div className="flex flex-wrap justify-center items-center gap-6 mt-4">
            <img
              src="/business-standred.png"
              alt="txigo-local-car-rental-business-standard-media-coverage"
              className="h-24 md:h-28 object-contain px-2"
            />
            <img
              src="/mint.png"
              alt="txigo-local-car-rental-mint-media-coverage"
              className="h-20 md:h-24 object-contain px-2"
            />
            <img
              src="/hindustan-times.png"
              alt="txigo-local-car-rental-hindustan-times-media-coverage"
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



      <section className="bg-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Book {from} to {to} Loacal Car Rentals with Txigo
            </h2>
            <div className="mt-3 h-1 w-20 bg-orange-500 mx-auto"></div>
          </div>

          <div className="prose max-w-none">
            <p className="text-lg text-gray-700 mb-6">
              Book {from} to {to} Local Car Rentals for Corporate Events, Sightseeing, Weddings etc.
            </p>

            <p className="text-gray-600 mb-8">
              Explore the famous and most visited sightseeing places from {from} to {to} with Our Company's affordable car rental packages, and embark on a journey of comfort, convenience, variety, and unmatched reliability with the best car rental services of Our Company, the only choice for travelers. With us, experience a seamless road journey in premium cabs and local taxis, combining the luxury of choice with the assurance of top-quality cab services.
            </p>

            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Options of local car rental services from {from} to {to} at Our Company
            </h3>

            <p className="text-gray-600 mb-6">
              Our Company offers various local taxi cab options from {from} to {to} catering to various needs and preferences. We offer top quality AC Sedans, SUVs, Travellers and even Buses for all types of events, be it weddings, corporate parties or corporate meetings, picnics, family gatherings for outing, or many more. Our top model AC fleets are equipped to provide the perfect cab type for your journey. Book a cab model as per your choice and needs. We are there to fulfill all your demands.
            </p>

            <div className="w-full bg-blue-300 shadow-lg rounded-xl p-4 mx-2">
              <h2 className="text-xl md:text-2xl font-bold text-white border-b border-white pb-2 mb-3 text-center">
                Our Local Car Rental Car Options
              </h2>

              <div className="flex flex-wrap justify-center gap-2 sm:gap-4 md:gap-6">
                {[
                  { src: "/inova-crysta.jpg", title: "Hatchback", seats: "4 Seater", alt: "txigo-local-car-rental-4-seater-hatchback" },
                  { src: "/etios-cab.jpg", title: "Sedan", seats: "4 Seater", alt: "txigo-local-car-rental-4-seater-sedan" },
                  { src: "/suv.jpg", title: "SUV Large", seats: "7 Seater", alt: "txigo-local-car-rental-7-seater-suv-large" },
                  { src: "/tempo-1.jpg", title: "Full Size Van", seats: "12 Seater", alt: "txigo-local-car-rental-full-12-seater-full-size-van" },
                ].map((car, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 sm:gap-4 p-2 shrink-0"
                  >
                    <div className="rounded-full border-2 border-black p-1 sm:p-2">
                      <Image
                        src={car.src}
                        alt={car.alt}
                        width={40}
                        height={40}
                        className="rounded-full object-cover sm:w-[70px] sm:h-[70px]"
                      />
                    </div>
                    <div className="text-[10px] sm:text-sm">
                      <h3 className="font-semibold text-gray-800">{car.title}</h3>
                      <p className="text-gray-700">{car.seats}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <h3 className="text-xl mt-4 font-bold text-gray-800 mb-4">
              Car Rental Fares from {from} to {to}
            </h3>

            <p className="text-gray-600 mb-4">
              Get customized car rental packages from {from} to {to} at competitive local car rental fares. We offer transparent local car rental fares from {from} to {to} in your city. With us, you can book a cab for half-day or full-day with our different rental cab packages starting from an hour, 04 hours, 08 hours rental packages, till full-day car rental packages at reasonable pricing, full clear with no hidden charges. Book in advance for great exclusive deals.
            </p>

            <div className="overflow-x-auto mb-8">
              <table className="min-w-full border">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-3">Cab Type</th>
                    <th className="border p-3">Half-Day Fare</th>
                    <th className="border p-3">Full-Day Fare</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border p-3">AC Sedans</td>
                    <td className="border p-3">₹1335</td>
                    <td className="border p-3">₹2512</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border p-3">AC SUVs & MUVs</td>
                    <td className="border p-3">₹2406</td>
                    <td className="border p-3">₹3595</td>
                  </tr>
                  <tr>
                    <td className="border p-3">Premium SUVs</td>
                    <td className="border p-3">₹2629</td>
                    <td className="border p-3">₹4232</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border p-3">AC Tempo Travellers</td>
                    <td className="border p-3">₹6917</td>
                    <td className="border p-3">₹8520</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Why prefer local car rentals over self-drive car rentals in {from} to {to}?
            </h3>

            <p className="text-gray-600 mb-6">
              Our local car rentals in {from} to {to} are more preferred over self-driven car rentals in many areas, as with these local car rental services, you choose peace, a relaxed cab journey instead of driving yourself. The cab drivers and vendor partners are very efficient and are competent enough for your trip. You get the benefits of having a Guide for any trip when you choose chauffeur-driven car rental services over self-driven car rental services, as the drivers are highly experienced and have proper knowledge of all the local routes, hence helping you to explore smoothly as per your convenience in any area at any hour. Free yourself from the hassles of navigation and traffic and enjoy a peaceful, comfortable, and relaxed journey.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Travel Expertise</h4>
                <p className="text-gray-600">Professional drivers who know the best routes</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Door to Door Pickup</h4>
                <p className="text-gray-600">We pick you up from your preferred location</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Sitback and Relax</h4>
                <p className="text-gray-600">No driving stress, just enjoy your journey</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Zero Liability</h4>
                <p className="text-gray-600">We handle all vehicle-related responsibilities</p>
              </div>
            </div>

            <div className="mb-8">
              <h4 className="font-semibold text-lg mb-3">Key Benefits</h4>
              <ul className="space-y-3 text-gray-600">
                <li><strong>Doorstep pick-up and drop-off service:</strong> Enjoy hassle-free travel with our complimentary doorstep pick-up and drop-off service.</li>
                <li><strong>Expert chauffeurs at your service:</strong> Our multilingual chauffeurs are well-trained in driving and navigation, offering you valuable local insights.</li>
                <li><strong>Relax and enjoy the ride:</strong> Leave the driving to our professional chauffeurs and escape the city's challenging traffic.</li>
                <li><strong>Streamlined booking process:</strong> Book your ride effortlessly with our website or app in just four quick steps.</li>
                <li><strong>Zero reliability:</strong> Booking our local taxi cabs requires no security deposits.</li>
              </ul>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-4">
              How to Book Car Rental with Our Company from {from} to {to}?
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Book Online</h4>
                <p className="text-gray-600">Book your Cab on our website: Visit our website to choose your cab package along with your preferred car. Select a time and get instant booking confirmation in a few clicks. Our user-friendly online cab booking website provides a streamlined booking experience, allowing you to plan your trip with ease.</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Mobile App</h4>
                <p className="text-gray-600">Download the app: Our Android & iOS car rental app allows you to book, manage easily. You get exclusive app-only deals and coupons for your latest travel needs.</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Call Center</h4>
                <p className="text-gray-600">Reservation Call Centre: For any kind of human assistance for your cab booking process, our dedicated call centre offers bespoke solutions and support in planning your travel itinerary. Give us a call for 24*7 support</p>
              </div>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Other Car Rental Services available
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Outstation Trips</h4>
                <p className="text-gray-600">Choose our outstation cab services from {from} to {to} for longer trips. Our outstation cab services ensure you have a stress-free, comfortable long-distance journey. You can even carry your friend, your Pet too, along with you in our outstation cabs, which are pet-friendly and safe for your journey.</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Airport Transfers</h4>
                <p className="text-gray-600">With our timely and comfortable airport transfer services from {from} to {to}, avoid the hassle of being stuck in jams after tiring long flights or early departures. With free wait times, enjoy the punctual, stress-free transfers to and from the airport or station.</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Corporate Car Rentals</h4>
                <p className="text-gray-600">Our corporate car rental services cater to the unique needs of corporate events, meetings, or any kind of business travel. Book the perfect cab for your client meetings, executive travel offering professionalism, reliable premium fleets with top-rated polite cab drivers.</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Wedding Car Rentals</h4>
                <p className="text-gray-600">Make your special day memorable with our premium, luxurious wedding car rental services. Our fleets of premium vehicles add a touch of glamour to your wedding with unique decoration to make every moment unforgettable.</p>
              </div>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Why choose Our Company car rentals for {from} to {to}?
            </h3>

            <p className="text-gray-600 mb-6">
              Choosing Our Company Car Rentals means prioritizing comfort, safety, and convenience. Renowned for delivering exceptional service, we are the trusted choice for travelers seeking dependable car rental solutions.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Service guaranteed</h4>
                <p className="text-gray-600">At our company, last-minute cancellations never happen. We pride ourselves on our commitment to exceptional service.</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Transparent pricing</h4>
                <p className="text-gray-600">We follow a transparent pricing policy where customers pay what they see at the end of the trip.</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Expert chauffeurs</h4>
                <p className="text-gray-600">Our chauffeurs are more than drivers; they are seasoned professionals skilled in navigation and customer service.</p>
              </div>
              <div className="border p-4 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">Well-maintained cars</h4>
                <p className="text-gray-600">We understand the importance of a reliable vehicle for a smooth journey. That's why our cars are rigorously maintained.</p>
              </div>
            </div>
          </div>

          <div className="mt-8">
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
                  title: "What types of vehicles are available for rent?",
                  description: "We offer various options including compact hatchbacks, comfortable sedans, SUVs, and tempo travellers.",
                },
                {
                  title: "Are there any hidden fees or additional charges?",
                  description: "We follow a transparent billing policy, charging customers only for their trip and nothing beyond.",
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
              <a href="/rental-cabs" className="hover:underline">Book an rental Cab</a>
            </li>
            <li>
              <a href="/rental-cabs" className="hover:underline">Book a Local Hourly Rental</a>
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
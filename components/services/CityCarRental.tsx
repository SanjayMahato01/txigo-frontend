"use client"
import { useParams } from "next/navigation";
import Image from "next/image";
import { BookingForm } from "../BookingForm";
import Link from "next/link";

const CityCarRentalPage = () => {
    const params = useParams();

    // Handle city slug from URL
    const citySlug = Array.isArray(params?.slug) ? params?.slug[0] : params?.slug as string;

    // Format city name (e.g., "new-york" → "New York")
    const formattedCityName = citySlug
        ? citySlug
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
        : 'Your City';

    // Car rental data - would typically come from API
    const availableCars = [
        {
            id: 1,
            model: "Toyota Innova Crysta",
            type: "Premium SUV",
            price: "₹3,500/day",
            features: ["7 Seater", "Automatic", "Free Cancellation"],
            image: "/cars/innova.png",
            rating: 4.8,
            reviews: 124
        },
        {
            id: 2,
            model: "Hyundai Creta",
            type: "Compact SUV",
            price: "₹2,800/day",
            features: ["5 Seater", "Sunroof", "Free 100km/day"],
            image: "/cars/creta.png",
            rating: 4.6,
            reviews: 98
        },
        {
            id: 3,
            model: "Maruti Suzuki Swift",
            type: "Hatchback",
            price: "₹1,800/day",
            features: ["5 Seater", "25kmpl Mileage", "Quick Delivery"],
            image: "/cars/swift.png",
            rating: 4.5,
            reviews: 156
        },
        {
            id: 4,
            model: "Kia Carnival",
            type: "Luxury MPV",
            price: "₹5,500/day",
            features: ["9 Seater", "Captain Seats", "Premium Sound"],
            image: "/cars/carnival.png",
            rating: 4.9,
            reviews: 72
        },
        {
            id: 5,
            model: "Tata Nexon EV",
            type: "Electric SUV",
            price: "₹3,200/day",
            features: ["300km Range", "Fast Charging", "Eco Friendly"],
            image: "/cars/nexon-ev.png",
            rating: 4.7,
            reviews: 115
        },
        {
            id: 6,
            model: "Mahindra Thar",
            type: "Off-Road SUV",
            price: "₹4,000/day",
            features: ["4WD", "Convertible Top", "Adventure Ready"],
            image: "/cars/thar.png",
            rating: 4.8,
            reviews: 89
        }
    ];

    return (
        <>
         <div className="relative md:h-[75vh]">
        
                {/* Full-screen background image */}
                <div className="absolute inset-0 -z-10">
                  <Image
                    src="/banner.jpg"
                    alt="Travel Background"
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
                        {formattedCityName} Car Rental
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
                <section className="rounded-xl md:static pb-10 md:p-1 max-w-xs sm:max-w-md md:max-w-3xl mx-auto text-center flex items-center justify-center gap-1 md:gap-2">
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
        
            <div className="max-w-5xl mx-auto px-4 py-4">
                {/* Hero Section */}
                <section className="mb-8 text-center">
                  <h1 className="text-xl font-semibold my-3 border-t-2 border-b-2 border-gray-300 py-2 text-gray-800">
                    Book Local Car Rentals for Corporate Events, Sightseeing, Weddings etc.
                  </h1>
          
                  <p className="text-md text-gray-600 max-w-3xl mx-auto">
                    Explore the famous and most visited sightseeing places in your city with Txigo's affordable car rental packages, and embark on a journey of comfort, convenience, variety, and unmatched reliability with the best car rental services of Txigo, the only choice for travelers. With us, experience a seamless road journey in premium cabs and local taxis, combining the luxury of choice with the assurance of top-quality cab services.
                  </p>
                </section>
          
                {/* Cab Options */}
                <section className="flex flex-col justify-center items-center ">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2 text-center">
                    Options of local car rental services at Txigo
                  </h2>
                  <p className="mb-4 text-gray-600 px-4 text-center max-w-2xl text-sm">
                    Txigo offers various local taxi cab options catering to various needs and preferences. Txigo offers top quality AC Sedans, SUVs, Travellers and even Buses for all types of events, be it weddings, corporate parties or corporate meetings, picnics, family gatherings for outing, or many more. Our fleets are equipped to provide the perfect cab type for your journey. Book a cab model as per your choice and needs. We are there to fulfill all your demands.
                  </p>
          
                  <div className="w-full bg-blue-300 shadow-lg rounded-xl p-4 mx-2">
                    <h2 className="text-xl md:text-2xl font-bold text-white border-b border-white pb-2 mb-3 text-center">
                      Our Car Options at {formattedCityName}
                    </h2>
          
                    <div className="flex flex-wrap justify-center gap-2 sm:gap-4 md:gap-6">
                      {[
                        { src: "/inova-crysta.jpg", title: "Hatchback", seats: "4 Seater" },
                        { src: "/etios-cab.jpg", title: "Sedan", seats: "4 Seater" },
                        { src: "/suv.jpg", title: "SUV Large", seats: "7 Seater" },
                        { src: "/tempo-1.jpg", title: "Full Size Van", seats: "12 Seater" },
                      ].map((car, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 sm:gap-4 p-2 shrink-0"
                        >
                          <div className="rounded-full border-2 border-black p-1 sm:p-2">
                            <Image
                              src={car.src}
                              alt={car.title}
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
                </section>
          
                {/* Fleet Options */}
                <section className="mb-8 px-4 mt-4 md:px-8">
                  <h3 className="text-2xl font-bold mb-3 text-gray-800">
                    Car Rental Fares in Txigo at {formattedCityName}
                  </h3>
                  <p className="mb-4 text-gray-600 max-w-2xl">
                    Get customized car rental packages at competitive local car rental fares only in Txigo. We offer transparent local car rental fares in your city. With us, you can book a cab for half-day or full-day with our different rental cab packages starting from an hour, 04 hours, 08 hours rental packages, till full-day car rental packages at reasonable pricing, full clear with no hidden charges. Book in advance for great exclusive deals.
                  </p>
          
                  <div className="overflow-x-auto">
                    <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
                      <thead className="bg-blue-100 text-gray-700 text-sm uppercase">
                        <tr>
                          <th className="py-3 px-6 text-left">Cab Type</th>
                          <th className="py-3 px-6 text-left">Half-Day Fare</th>
                          <th className="py-3 px-6 text-left">Full-Day Fare</th>
                        </tr>
                      </thead>
                      <tbody className="text-gray-700 text-sm divide-y divide-gray-200">
                        <tr className="hover:bg-gray-50">
                          <td className="py-3 px-6">AC Sedans</td>
                          <td className="py-3 px-6">₹1335</td>
                          <td className="py-3 px-6">₹2512</td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                          <td className="py-3 px-6">AC SUVs & MUVs</td>
                          <td className="py-3 px-6">₹2406</td>
                          <td className="py-3 px-6">₹3595</td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                          <td className="py-3 px-6">Premium SUVs</td>
                          <td className="py-3 px-6">₹2629</td>
                          <td className="py-3 px-6">₹4232</td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                          <td className="py-3 px-6">AC Tempo Travellers</td>
                          <td className="py-3 px-6">₹6917</td>
                          <td className="py-3 px-6">₹8520</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>
          
                {/* Why Choose Txigo */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">
                    Why prefer local car rentals over self-drive car rentals?
                  </h2>
                  <p className="mb-4 text-gray-600">
                    Txigo's local car rentals are more preferred over self-driven car rentals in many areas, as with these local car rental services, you choose peace, a relaxed cab journey instead of driving yourself. The cab drivers and vendor partners of Txigo are very efficient and are competent enough for your trip. You get the benefits of having a Guide for any trip when you choose chauffeur-driven car rental services over self-driven car rental services, as the drivers are highly experienced and have proper knowledge of all the local routes, hence helping you to explore smoothly as per your convenience in any area at any hour. Free yourself from the hassles of navigation and traffic and enjoy a peaceful, comfortable, and relaxed journey.
                  </p>
          
                  <div className="grid gap-6 mb-6">
                    <section className="py-8 bg-blue-50">
                      <div className="container mx-auto px-4">
                        <h2 className="text-3xl font-bold text-center text-blue-800 mb-8">
                          Txigo Over Self-Drive Cabs
                        </h2>
          
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                          <div className="bg-white rounded-xl p-6 shadow-md text-center">
                            <div className="bg-blue-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4 overflow-hidden">
                              <Image
                                src="/banner.jpg"
                                alt="Travel Expertise"
                                width={96}
                                height={96}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <h3 className="text-xl font-semibold text-blue-800 mb-2">Travel Expertise</h3>
                            <p className="text-gray-600">Professional drivers who know the best routes</p>
                          </div>
          
                          <div className="bg-white rounded-xl p-6 shadow-md text-center">
                            <div className="bg-blue-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4 overflow-hidden">
                              <Image
                                src="/banner.jpg"
                                alt="Door to Door Pickup"
                                width={96}
                                height={96}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <h3 className="text-xl font-semibold text-blue-800 mb-2">Door to Door Pickup</h3>
                            <p className="text-gray-600">We pick you up from your preferred location</p>
                          </div>
          
                          <div className="bg-white rounded-xl p-6 shadow-md text-center">
                            <div className="bg-blue-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4 overflow-hidden">
                              <Image
                                src="/banner.jpg"
                                alt="Sitback and Relax"
                                width={96}
                                height={96}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <h3 className="text-xl font-semibold text-blue-800 mb-2">Sitback and Relax</h3>
                            <p className="text-gray-600">No driving stress, just enjoy your journey</p>
                          </div>
          
                          <div className="bg-white rounded-xl p-6 shadow-md text-center">
                            <div className="bg-blue-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4 overflow-hidden">
                              <Image
                                src="/banner.jpg"
                                alt="Zero Liability"
                                width={96}
                                height={96}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <h3 className="text-xl font-semibold text-blue-800 mb-2">Zero Liability</h3>
                            <p className="text-gray-600">We handle all vehicle-related responsibilities</p>
                          </div>
                        </div>
                      </div>
                    </section>
          
                    <div className="space-y-3">
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mt-1 mr-3 text-blue-500">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">Doorstep pick-up and drop-off service</h3>
                          <p className="text-gray-600">Enjoy hassle-free travel with our complimentary doorstep pick-up and drop-off service.</p>
                        </div>
                      </div>
          
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mt-1 mr-3 text-blue-500">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">Expert chauffeurs at your service</h3>
                          <p className="text-gray-600">Our multilingual chauffeurs are well-trained in driving and navigation, offering you valuable local insights.</p>
                        </div>
                      </div>
          
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mt-1 mr-3 text-blue-500">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">Relax and enjoy the ride</h3>
                          <p className="text-gray-600">Leave the driving to our professional chauffeurs and escape the city's challenging traffic.</p>
                        </div>
                      </div>
          
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mt-1 mr-3 text-blue-500">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">Streamlined booking process</h3>
                          <p className="text-gray-600">Book your ride effortlessly with Txigo's website or app in just four quick steps.</p>
                        </div>
                      </div>
          
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mt-1 mr-3 text-blue-500">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">Zero reliability</h3>
                          <p className="text-gray-600">Booking Txigo's local taxi cabs requires no security deposits.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
          
                {/* Booking Process */}
                <section className="py-8 bg-gray-50">
                  <div className="container mx-auto px-4 max-w-4xl">
                    <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
                      How to book Car Rental with Txigo
                    </h2>
          
                    <div className="space-y-6">
                      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-xl font-semibold text-blue-600 mb-3 flex items-center">
                          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                          </svg>
                          Book Online
                        </h3>
                        <p className="text-gray-600">
                          Book your Cab on our website: Visit Txigo's website to choose your cab package along with your preferred car. Select a time and get instant booking confirmation in a few clicks. Our user-friendly online cab booking website provides a streamlined booking experience, allowing you to plan your trip with ease.
                        </p>
                      </div>
          
                      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-xl font-semibold text-blue-600 mb-3 flex items-center">
                          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                          Mobile App
                        </h3>
                        <p className="text-gray-600">
                          Download the app: txigo's Android & iOS car rental app allows you to book, manage easily. You get exclusive app-only deals and coupons for your latest travel needs.
                        </p>
                      </div>
          
                      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-xl font-semibold text-blue-600 mb-3 flex items-center">
                          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          Call Center
                        </h3>
                        <p className="text-gray-600">
                          Reservation Call Centre: For any kind of human assistance for your cab booking process, Txigo's dedicated call centre offers bespoke solutions and support in planning your travel itinerary. Give us a call for 24*7 support
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
          
                {/* Other Services */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2 text-center">
                    Other Car Rental Services available at Txigo
                  </h2>
          
                  <div className="flex flex-col gap-4">
                    <div className="w-full p-2">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        Outstation Trips - Oneway Cabs and Roundtrip Cabs at {formattedCityName}
                      </h3>
                      <p className="text-gray-600">
                        Choose Txigo's outstation cab services for longer trips. Our outstation cab services ensure you have a stress-free, comfortable long-distance journey. You can even carry your friend, your Pet too, along with you in our outstation cabs, which are pet-friendly and safe for your journey.
                      </p>
                    </div>
          
                    <div className="w-full p-2">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        Airport Transfers or Station Transfers at {formattedCityName}
                      </h3>
                      <p className="text-gray-600">
                        With Txigo's timely and comfortable airport transfer services, avoid the hassle of being stuck in jams after tiring long flights or early departures. With free wait times, enjoy the punctual, stress-free transfers to and from the airport or station.
                      </p>
                    </div>
          
                    <div className="w-full p-2">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        Corporate Car Rentals:
                      </h3>
                      <p className="text-gray-600">
                        Txigo's corporate car rental services cater to the unique needs of corporate events, meetings, or any kind of business travel. Book the perfect cab for your client meetings, executive travel offering professionalism, reliable premium fleets with top-rated polite cab drivers. Enjoy the flexible booking system with dedicated support that accommodates the nature of business schedules.
                      </p>
                    </div>
          
                    <div className="w-full p-2">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        Wedding Car Rentals
                      </h3>
                      <p className="text-gray-600">
                        Make your special day memorable with Txigo's premium, luxurious wedding car rental services. Our fleets of premium vehicles add a touch of glamour to your wedding with unique decoration to make every moment unforgettable, simply as memorable as the ceremony itself.
                      </p>
                    </div>
                  </div>
                </section>
          
                {/* Cities Section */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">
                    Book Car rental services at {formattedCityName}
                  </h2>
                  <p className="mb-4 text-gray-600">
                    Book car rentals across various cities with Txigo at the most affordable pocket friendly cab rates. Select from the options of available packages of 4 hours/40 kms, 08 hours/80 kms to 12 hours/120 kms to explore the popular destinations with our knowledgeable drivers. Enjoy scenic drives, beauty of the tourist spots with Txigo's local car rentals.
                  </p>
          
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      ['Bangalore', 'Mumbai', 'Hyderabad', 'Delhi'],
                      ['Goa', 'Chennai', 'Pune', 'Ahmedabad']
                    ].map((group, groupIndex) => (
                      <div key={groupIndex} className="flex flex-col gap-3">
                        {group.map((city) => (
                          <Link
                            key={city}
                            href={`/${city.toLowerCase()}/rental`}
                            className="text-center text-gray-700 font-medium hover:text-blue-600 hover:underline transition duration-200"
                          >
                            {city} car rental
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </section>
          
                {/* Why Choose Txigo */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">
                    Why choose Txigo car rentals?
                  </h2>
                  <p className="mb-4 text-gray-600">
                    Choosing Txigo Car Rentals means prioritizing comfort, safety, and convenience.
                    Renowned for delivering exceptional service, Txigo is the trusted choice for travelers seeking dependable car rental solutions.
                  </p>
          
                  <div className="flex flex-col gap-3">
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">Service guaranteed</h3>
                      <p className="text-gray-600">
                        At Txigo, last-minute cancellations never happen. We pride ourselves on our commitment to exceptional service.
                      </p>
                    </div>
          
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">Transparent pricing</h3>
                      <p className="text-gray-600">
                        Txigo follows a transparent pricing policy where customers pay what they see at the end of the trip.
                      </p>
                    </div>
          
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">Expert chauffeurs</h3>
                      <p className="text-gray-600">
                        Our chauffeurs are more than drivers; they are seasoned professionals skilled in navigation and customer service.
                      </p>
                    </div>
          
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">Track record</h3>
                      <p className="text-gray-600">
                        Txigo's commitment to excellence is reflected in our customer reviews with a consistent rating of 4.4 stars and above.
                      </p>
                    </div>
          
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">Well-maintained cars</h3>
                      <p className="text-gray-600">
                        We understand the importance of a reliable vehicle for a smooth journey. That's why our cars are rigorously maintained.
                      </p>
                    </div>
                  </div>
                </section>
          
                {/* Exclusive Services */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">
                    Txigo's exclusive services for an upgraded travel experience
                  </h2>
                  <p className="mb-4 text-gray-600">
                    Txigo sets the standard for excellence by launching special cab services in over 20 major Indian cities.
                    These services transcend traditional transportation, offering a journey characterized by comfort and personalization.
                  </p>
          
                  <div className="flex flex-col gap-3">
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">VIP-assisted pickup</h3>
                      <p className="text-gray-600">
                        Experience the epitome of luxury from the very first step with our VIP-assisted pickup service.
                      </p>
                    </div>
          
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">Cabs with luggage Carriers</h3>
                      <p className="text-gray-600">
                        Our cars are equipped with dedicated luggage carriers, ensuring your belongings are transported safely.
                      </p>
                    </div>
          
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">Language-fluent drivers</h3>
                      <p className="text-gray-600">
                        With drivers who speak your language, we offer a unique, personalized exploration experience.
                      </p>
                    </div>
          
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">New car promise</h3>
                      <p className="text-gray-600">
                        Our fleet is continuously updated, ensuring you travel in the latest models equipped with modern amenities.
                      </p>
                    </div>
          
                    <div className="p-4 rounded-lg bg-transparent">
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">Pet-friendly cabs</h3>
                      <p className="text-gray-600">
                        Experience the thrill of a road trip to your favorite destination with Txigo's pet-friendly cabs.
                      </p>
                    </div>
                  </div>
                </section>
          
                {/* About Section */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">
                    About Txigo Car Rentals
                  </h2>
                  <p className="text-gray-600">
                    Txigo Car Rentals has emerged as India's premier chauffeur-driven car rental service provider, specializing in local, outstation, and airport cab services. Committed to delivering reliable, safe, and affordable transportation, Txigo boasts an unparalleled presence across more than 2500 cities, establishing itself as the country's most extensive cab service network.
                  </p>
                </section>
          
                {/* FAQ Section */}
                <section>
                  <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">
                    Frequently asked questions by Txigo customers
                  </h2>
          
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        How can I book a local car rental with Txigo?
                      </h3>
                      <p className="text-gray-600">
                        Book a local taxi cab with Txigo by visiting our website, downloading our cab booking app, or calling our responsive customer care service.
                      </p>
                    </div>
          
                    <div>
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        What types of vehicles are available for rent?
                      </h3>
                      <p className="text-gray-600">
                        Txigo offers various options for a local taxi service. Our fleet includes compact hatchbacks, comfortable sedans, SUVs, and tempo travellers.
                      </p>
                    </div>
          
                    <div>
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        Are there any hidden fees or additional charges?
                      </h3>
                      <p className="text-gray-600">
                        At Txigo, we follow a transparent billing policy, charging customers only for their trip and nothing beyond.
                      </p>
                    </div>
          
                    <div>
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        What is Txigo's cancellation policy?
                      </h3>
                      <p className="text-gray-600">
                        You may cancel the booking 24 hours prior to the time of the journey without any cancellation charges for all services.
                      </p>
                    </div>
                  </div>
                </section>
          
                <section className="py-6">
                  <div className="max-w-4xl mx-auto px-4">
                    <h2 className="text-2xl font-semibold mb-4 border-t border-b border-gray-300 py-3">
                      Popular Cab Services by Txigo
                    </h2>
          
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-blue-600 font-medium">
                      <li>
                        <a href="/" className="hover:underline">Homepage</a>
                      </li>
                      <li>
                        <a href="/oneWayCabs" className="hover:underline">One Way Cabs</a>
                      </li>
                      <li>
                        <a href="/services/airport" className="hover:underline">Airport Taxi</a>
                      </li>
                      <li>
                        <a href="/services/airport" className="hover:underline">Reviews & Testimonials</a>
                      </li>
                      <li>
                        <a href="/" className="hover:underline">Book Oneway Cabs</a>
                      </li>
                      <li>
                        <a href="/about" className="hover:underline">Our Company</a>
                      </li>
                    </ul>
                  </div>
                </section>
              </div>
        </>

    );
};

export default CityCarRentalPage;
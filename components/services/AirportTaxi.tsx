

export default function AirportTaxi() {
  return (
<div className="max-w-5xl mx-auto px-4 py-8">
  {/* Hero Section */}
  <section className="mb-12 text-center">
    <h1 className="text-3xl font-bold text-gray-800 mb-6">
      Hire Reliable Airport Taxi - On-Time Service Guaranteed
    </h1>
    <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-8">
      Make your airport journeys stress-free and budget-friendly with Txigo Airport Cabs. Whether it's a local drop or an outstation ride, enjoy a variety of cab options to suit your needs, with professional chauffeurs, timely pickups, and top-rated service guaranteed.
    </p>
    
    <div className="border-t-2 border-b-2 border-gray-300 py-4">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Txigo's Range of Airport Taxi Options
      </h2>
      <p className="text-gray-600 max-w-3xl mx-auto">
        At Txigo Cabs, we offer a wide selection of airport cabs—from compact cars ideal for solo travelers or short trips, to spacious SUVs for groups or long-distance journeys. No matter your requirement, our fleet ensures a smooth, comfortable ride every time.
      </p>
    </div>
  </section>

  {/* Pricing Section */}
  <section className="mb-12 px-4 md:px-8">
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        Affordable & Transparent Airport Taxi Fare
      </h2>
      <p className="text-gray-600 mb-6 max-w-2xl">
        Enjoy budget-friendly and transparent pricing with Txigo. Whether it's a quick city transfer or an intercity airport drop, our cab fares are clear and competitive—without hidden charges.
      </p>
    </div>

    <div className="overflow-x-auto mb-8">
      <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
        <thead className="bg-blue-100 text-gray-700 text-sm uppercase">
          <tr>
            <th className="py-3 px-6 text-left">Cab Type</th>
            <th className="py-3 px-6 text-left">Airport Taxi Fare (Starting From)</th>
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

    <div className="bg-blue-50 p-6 rounded-lg">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Airport Taxi Services Offered by Txigo</h3>
      <ul className="list-disc pl-5 space-y-2 text-gray-600">
        <li>One-way airport transfers</li>
        <li>Outstation cabs from the airport</li>
        <li>Local hourly rentals for airport layovers</li>
      </ul>
    </div>
  </section>

  {/* Services Section */}
  <section className="mb-12 px-4 md:px-8">
    <div className="grid md:grid-cols-3 gap-6">
      <div className="border border-gray-200 p-6 rounded-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-3">One-Way Airport Taxi Service</h3>
        <p className="text-gray-600">
          Need a one-way ride from or to the airport? Txigo's one-way airport cab lets you pre-book your ride online or via app, avoiding long queues or unreliable shuttle waits. Our professional chauffeurs ensure you reach your destination on time and comfortably.
        </p>
      </div>
      
      <div className="border border-gray-200 p-6 rounded-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-3">Outstation Cabs from the Airport</h3>
        <p className="text-gray-600">
          Arriving at the airport and heading out of town? Book a chauffeur-driven outstation cab with Txigo and enjoy a seamless journey to nearby cities, hills, or vacation spots—all at your convenience.
        </p>
      </div>
      
      <div className="border border-gray-200 p-6 rounded-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-3">Local Hourly Rentals</h3>
        <p className="text-gray-600">
          Exploring the city during a layover? Choose Txigo's hourly rental cabs with flexible packages from 4 hours/40 km to 12 hours/120 km for shopping, sightseeing, or short errands.
        </p>
      </div>
    </div>
  </section>

  {/* Booking Section */}
  <section className="mb-12 px-4 md:px-8">
    <h2 className="text-2xl font-bold text-gray-800 mb-6">How to Book an Airport Taxi with Txigo?</h2>
    
    <div className="grid md:grid-cols-3 gap-6 mb-8">
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-3">Online Airport Cab Booking Via Website:</h3>
        <p className="text-gray-600">
          Visit <a href="https://www.txigo.com" className="text-blue-600 hover:underline">txigo.com</a> to choose your cab, fill in trip details, and confirm the booking easily.
        </p>
      </div>
      
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-3">Airport Cab Booking App:</h3>
        <p className="text-gray-600">
          Download the Txigo app (Android & iOS) for fast booking, real-time tracking, and app-exclusive offers.
        </p>
      </div>
      
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-3">Call to Book Airport Taxi:</h3>
        <p className="text-gray-600">
          Reach us anytime at <span className="font-semibold">+91-9088485930</span> for 24/7 customer support and personalized assistance.
        </p>
      </div>
    </div>

    <div className="bg-blue-50 p-6 rounded-lg">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Why Choose Txigo Airport Cabs?</h3>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <li className="flex items-start">
          <span className="text-green-500 mr-2">✓</span>
          <span className="text-gray-600">Punctual Pickup & Drop: Never miss a flight with our reliable, on-time services.</span>
        </li>
        <li className="flex items-start">
          <span className="text-green-500 mr-2">✓</span>
          <span className="text-gray-600">Experienced Drivers: Courteous, uniformed chauffeurs assist with luggage and navigation.</span>
        </li>
        <li className="flex items-start">
          <span className="text-green-500 mr-2">✓</span>
          <span className="text-gray-600">Multiple Service Types: Choose from airport drops, intercity transfers, and city tours.</span>
        </li>
        <li className="flex items-start">
          <span className="text-green-500 mr-2">✓</span>
          <span className="text-gray-600">No Surge Pricing: Enjoy fixed fares and prepaid bookings—no last-minute price hikes.</span>
        </li>
        <li className="flex items-start">
          <span className="text-green-500 mr-2">✓</span>
          <span className="text-gray-600">Custom Travel Plans: Modify stops or routes as per your convenience during the ride.</span>
        </li>
      </ul>
    </div>
  </section>

  {/* Cities Section */}
  <section className="mb-12 px-4 md:px-8">
    <h2 className="text-2xl font-bold text-gray-800 mb-6">Available in Major Indian Cities</h2>
    <p className="text-gray-600 mb-6">
      Txigo's airport taxi service is available across India's top cities:
    </p>

    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {['Mumbai', 'Delhi', 'Kolkata', 'Pune', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Goa', 'Trivandrum'].map((city) => (
        <div key={city} className="text-center bg-gray-50 py-3 px-4 rounded-lg">
          <p className="text-gray-700 font-medium">{city}</p>
        </div>
      ))}
    </div>
  </section>

  {/* Features Section */}
  <section className="mb-12 px-4 md:px-8">
    <h2 className="text-2xl font-bold text-gray-800 mb-6">Exclusive Features by Txigo Airport Cabs</h2>
    <div className="grid md:grid-cols-2 gap-6">
      <div className="border-l-4 border-orange-500 pl-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">VIP Pickup Assistance</h3>
        <p className="text-gray-600">
          Enjoy a premium experience from door to terminal with Txigo's exclusive VIP meet & greet service.
        </p>
      </div>
      <div className="border-l-4 border-orange-500 pl-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Luggage-Friendly Vehicles</h3>
        <p className="text-gray-600">
          All cabs are fitted with luggage carriers for your convenience during airport transfers.
        </p>
      </div>
      <div className="border-l-4 border-orange-500 pl-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Language-Fluent Drivers</h3>
        <p className="text-gray-600">
          Get drivers who speak your preferred language for better communication throughout your journey.
        </p>
      </div>
      <div className="border-l-4 border-orange-500 pl-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">New Car Promise</h3>
        <p className="text-gray-600">
          Ride in clean, well-maintained, and latest model cars for a stylish and comfortable experience.
        </p>
      </div>
    </div>
  </section>

  {/* About Section */}
  <section className="mb-12 px-4 md:px-8 bg-gray-50 p-6 rounded-lg">
    <h2 className="text-2xl font-bold text-gray-800 mb-4">About Txigo Airport Cabs</h2>
    <p className="text-gray-600">
      Txigo is one of India's emerging intercity and airport cab providers, focused on punctuality, comfort, and affordability. With a strong presence in over 2500+ cities and growing, we are redefining how India travels—one ride at a time.
    </p>
  </section>

  {/* FAQ Section */}
  <section className="mb-12 px-4 md:px-8">
    <h2 className="text-2xl font-bold text-gray-800 mb-6">FAQs – Txigo Airport Taxi Booking</h2>
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">1. Is Txigo available 24x7 for airport transfers?</h3>
        <p className="text-gray-600">
          Yes, we provide round-the-clock service across major cities to match any flight schedule.
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">2. How do I book an airport taxi online?</h3>
        <p className="text-gray-600">
          Visit <a href="https://www.txigo.com" className="text-blue-600 hover:underline">txigo.com</a> or download our app to book an airport taxi in your city. Choose your vehicle, set your pickup, and confirm your booking.
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">3. What are the payment options?</h3>
        <p className="text-gray-600">
          We accept cash, cards, UPI, and digital wallets like PhonePe, GPay, and more.
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">4. Can I book an outstation ride from the airport?</h3>
        <p className="text-gray-600">
          Absolutely. Choose a one-way or round-trip cab to nearby cities directly from the airport.
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">5. What vehicle types are available?</h3>
        <p className="text-gray-600">
          Our fleet includes hatchbacks, sedans, SUVs, premium vehicles, and tempo travellers for larger groups.
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">6. Do you provide airport meet-and-greet?</h3>
        <p className="text-gray-600">
          Yes. Our drivers will wait at the arrival gate with a placard and help with your luggage.
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">7. What's Txigo's cancellation policy?</h3>
        <p className="text-gray-600">
          Cancel up to 24 hours before pickup for airport rides without any fee to get full refund in wallet. Same-day cancellations may incur nominal charges depending on trip type.
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">8. Can we book pet friendly airport taxi via Txigo?</h3>
        <p className="text-gray-600">
          Yes, You can book pet friendly airport taxi to carry your bestfriend, Your pets along with you on every journey and get top rated drivers who can handle your pets too.
        </p>
      </div>
    </div>
  </section>
</div>
  )
}

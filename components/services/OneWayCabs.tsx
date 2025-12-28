"use client";

import { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";


import { Car, CheckCircle, Dog, Languages, Luggage } from "lucide-react";
import Link from "next/link";
import Image from 'next/image';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "TXIGO- Your trusted One Way Cab at best rate",
  description: "Book Intercity Cab from all over India, one way drop taxi, local hourly car rental, airport taxi at best price. Price starts Rs. 7/Km",
  keywords: [
    "intercity cab",
    "outstation cabs",
    "taxigo",
    "txigo",
    "rent a car for a day",
    "booking car rental",
    "outstation car rental",
    "cab rental",
    "car rent for one day",
    "car rental online booking",
    "car on rent for outstation",
    "car rental outstation",
    "car rental for outstation",
    "car hire for outstation",
    "car rental near me",
    "book car with driver"
  ],
  openGraph: {
    title: "TXIGO- Your trusted One Way Cab at best rate",
    description: "Book Intercity Cab from all over India, one way drop taxi, local hourly car rental, airport taxi at best price. Price starts Rs. 7/Km",
    type: "website",
    url: "https://www.txigo.com", // Replace with your actual URL
    siteName: "TXIGO",
  },

  alternates: {
    canonical: "https://www.txigo.com", // Replace with your actual URL
  },
};


const routes = [
  {
    from: "Bangalore",
    to: "Coorg",
    label: "Bangalore to Coorg road trip",
    distance: "254 km",
    time: "6 hours",
    bookText: "Bangalore to Coorg cabs",
  },
  {
    from: "Pune",
    to: "Bhimashankar",
    label: "Pune to Bhimashankar by road",
    distance: "124 km",
    time: "4 hours",
    bookText: "Pune to Bhimashankar cabs",
  },
  {
    from: "Dehradun",
    to: "Delhi",
    label: "Dehradun to Delhi road trip",
    distance: "239 km",
    time: "6 hours",
    bookText: "Dehradun to Delhi cabs",
  },
  {
    from: "Bangalore",
    to: "Mysore",
    label: "Bangalore to Mysore cab fares",
    distance: "282 km",
    time: "7 hours",
    bookText: "Bangalore to Mysore cab fares",
  },
  {
    from: "Jammu",
    to: "Srinagar",
    label: "Jammu to Srinagar road trip",
    distance: "244 km",
    time: "6 hours",
    bookText: "Jammu to Srinagar cabs",
  },
  {
    from: "Hyderabad",
    to: "Goa",
    label: "Hyderabad to Goa road trip",
    distance: "667 km",
    time: "15 hours",
    bookText: "Hyderabad to Goa cabs",
  },
];
type Route = {
  route: string;
  price: string;
  routeSlug: string;
};

type RegionRoutes = {
  [city: string]: Route[];
};

type OneWayRoutes = {
  [region: string]: RegionRoutes;
};

type ApiResponse = {
  message: string;
  data: Array<{
    city: {
      cityName: string;
      title: string;
      price: string;
    };
    _id: string;
    zone: string;
    __v: number;
  }>;
};

const OneWayCabPage = () => {
  const [oneWayRoutes, setOneWayRoutes] = useState<OneWayRoutes>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const topRoutes = [
    { route: "Mumbai to Pune", sedan: "₹1865", suv: "₹2368" },
    { route: "Pune to Mumbai", sedan: "₹2545", suv: "₹2597" },
    { route: "Dehradun to Delhi", sedan: "₹3188", suv: "₹4048" }
  ];

  const features = [
    { icon: <CheckCircle className="w-5 h-5" />, title: "Service Guaranteed", description: "Seamless travel experience from booking to drop" },
    { icon: <Car className="w-5 h-5" />, title: "Well-maintained Cars", description: "Regularly serviced vehicles for your safety" },
    { icon: <Languages className="w-5 h-5" />, title: "Language-fluent Chauffeurs", description: "Drivers who speak your preferred language" },
    { icon: <Luggage className="w-5 h-5" />, title: "Luggage Carriers", description: "Dedicated space for your belongings" },
    { icon: <Dog className="w-5 h-5" />, title: "Pet-friendly Cabs", description: "Travel comfortably with your furry friends" }
  ];

  const regionPairs = [
    ["West India", "East India", "South India"],
    ["North India", "Central India"],
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/oneWayCabs/get-city`);

        if (!response.ok) {
          throw new Error('Failed to fetch data');
        }
        const data: ApiResponse = await response.json();

        // Transform the API data into the required format
        const transformedData: OneWayRoutes = {};

        data.data.forEach(item => {
          let region = "";
          // Determine the region based on zone
          switch (item?.zone?.toLowerCase()) {
            case 'north':
              region = "North India";
              break;
            case 'south':
              region = "South India";
              break;
            case 'east':
              region = "East India";
              break;
            case 'west':
              region = "West India";
              break;
            case 'central':
              region = "Central India";
              break;
            default:
              region = "Other Regions";
          }

          const cityName = item?.city?.cityName;
          const route = {
            route: item?.city?.title,
            price: `₹${item?.city?.price}`,
            routeSlug: item?.city?.title?.toLowerCase().replace(/\s+/g, '-')
          };

          if (!transformedData[region]) {
            transformedData[region] = {};
          }

          if (!transformedData[region][cityName]) {
            transformedData[region][cityName] = [];
          }

          transformedData[region][cityName].push(route);
        });

        setOneWayRoutes(transformedData);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto flex justify-center items-center h-64">
        <p>Loading routes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-6xl mx-auto flex justify-center items-center h-64">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className=" max-w-6xl mx-hidden flex  flex-col items-center">
      {/* Top Banner */}
      <div className="w-full bg-[#cad5e6] mt-0 px-4 text-sm">
        <div className="container mx-auto flex items-center h-6">
          <Link href="/" className="text-gray-600 hover:underline">
            Home
          </Link>
          <span className="mx-1 text-gray-400">›</span>
          <span className="text-gray-700 font-medium">One Way Cab Drops</span>
        </div>
      </div>
      <Image
        src="/onewaydrop.png"
        alt="onewaycab"
        width={200}
        height={200}
        className="h-fit w-[80vw]"

      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-[70vw]">
        {regionPairs.map((pair, index) => (
          <div key={index} className="flex flex-col gap-8">
            {pair.map((region) => (
              region && ( // Only render if region is not empty
                <div key={region} className='bg-[#f7f8fa]  border-1 border-blue-100'>
                  <h2 className="text-xl font-semibold mb-4">{region}</h2>
                  {oneWayRoutes[region] ? (
                    <Accordion type="single" collapsible>
                      {Object.entries(oneWayRoutes[region]).map(([city, routes]) => (
                        <AccordionItem key={city} value={city}>
                          <AccordionTrigger>{city}</AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2 ">
                              {routes.map((route, i) => (
                                <li
                                  key={i}
                                  className="border rounded  hover:bg-gray-100 transition-colors duration-200"
                                >
                                  <Link href={`/one-way-cab/${route.routeSlug}-one-way-taxi`} className="flex justify-between text-blue-800 p-2">
                                    <span>{route.route} One Way Cab</span>
                                    <span className="font-medium">{route.price}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  ) : (
                    <p className="text-gray-500">No routes available for this region</p>
                  )}
                </div>
              )
            ))}
          </div>
        ))}
      </div>

      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 overflow-hidden">
  {/* Budget Section */}
  <section className="bg-white py-10 px-4 sm:px-6 text-gray-800">
    <div className="max-w-5xl mx-auto text-start">
      <p className="mb-3 text-sm sm:text-base leading-relaxed">
        Experience convenience and affordability with Txigo’s one-way cab service, with the freedom of choosing the perfect cab that fits your travel requirements and budget.
      </p>
      <h2 className="text-xl sm:text-2xl font-bold mb-4">
        Book One Way cabs for one-way journeys
      </h2>

      <p className="mb-3 text-sm sm:text-base leading-relaxed">
        One Way cabs are best for customers seeking a point-to-point drop without a return trip, especially if they are unsure of the return journey. Whether you require a one-way drop taxi to the airport, railway station, nearby city, hill station, or beach destination, Txigo's one-way car rental guarantees a safe, secure, and hassle-free travel experience.
      </p>
      <h2 className="text-xl sm:text-2xl font-bold mb-4">
        Txigo's One Way cab fares for top routes
      </h2>
      <p className="mb-5 text-sm sm:text-base leading-relaxed">
        Txigo offers a one-way taxi tariff for its one-way car rental service, ensuring customers pay for only what their trip entails rather than a hefty roundtrip fee for a point-to-point journey. This renders us one of the cheapest one-way car rental providers in the country, making our services quite pocket-friendly for travelers. Here is the list of our one-way taxi fares for top destinations.
      </p>

      <div className="overflow-x-auto mb-6">
        <table className="min-w-full table-auto border border-gray-200 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left py-2 px-3 font-semibold border-b">Cab Type</th>
              <th className="text-left py-2 px-3 font-semibold border-b">Price Starting From</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="py-2 px-3">AC Hatchbacks</td>
              <td className="py-2 px-3">₹12/km</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-3">AC Sedans</td>
              <td className="py-2 px-3">₹13.5/km</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-3">AC Premium SUVs</td>
              <td className="py-2 px-3">₹16/km</td>
            </tr>
            <tr>
              <td className="py-2 px-3">AC Tempo Travellers</td>
              <td className="py-2 px-3">₹26/km</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border border-gray-200 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left py-2 px-3 font-semibold border-b">Top Routes (starting from)</th>
              <th className="text-left py-2 px-3 font-semibold border-b">Sedan</th>
              <th className="text-left py-2 px-3 font-semibold border-b">SUV</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="py-2 px-3">Mumbai to Pune one-way cab fares</td>
              <td className="py-2 px-3">₹1865</td>
              <td className="py-2 px-3">₹2368</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 px-3">Pune to Mumbai one-way cab fares</td>
              <td className="py-2 px-3">₹2545</td>
              <td className="py-2 px-3">₹2597</td>
            </tr>
            <tr>
              <td className="py-2 px-3">Dehradun to Delhi one-way cab fares</td>
              <td className="py-2 px-3">₹3188</td>
              <td className="py-2 px-3">₹4048</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  {/* Cab Options */}
  <section className="flex flex-col justify-center items-center py-10 px-4 sm:px-6">
    <h2 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800 border-b pb-2 text-center">
      Wide range of one-way cab options with Txigo
    </h2>
    <p className="mb-6 text-gray-600 text-center max-w-2xl text-sm sm:text-base">
      Txigo provides multiple options for one-way taxis to suit travelers' different needs and preferences. From compact cars suitable for solo or couple journeys to spacious SUVs ideal for groups of up to eight members, Txigo's fleet has the perfect vehicle to make your journey comfortable and convenient.
    </p>

    <div className="w-full bg-blue-300 shadow-lg rounded-xl p-4">
      <h2 className="text-xl sm:text-2xl font-bold text-white border-b border-white pb-2 mb-4 text-center">
        Our One Way Cab Car Options
      </h2>

      <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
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
                className="rounded-full object-cover w-10 h-10 sm:w-[70px] sm:h-[70px]"
              />
            </div>
            <div className="text-xs sm:text-sm">
              <h3 className="font-semibold text-gray-800">{car.title}</h3>
              <p className="text-gray-700">{car.seats}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>

  {/* Fleet Options */}
  <div className="px-4 sm:px-6 mb-8">
    <div className="overflow-x-auto">
      <table className="min-w-full table-auto border border-gray-200 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-left py-2 px-3 font-semibold border-b">Popular Routes</th>
            <th className="text-left py-2 px-3 font-semibold border-b">Total Distance</th>
            <th className="text-left py-2 px-3 font-semibold border-b">Time Taken</th>
            <th className="text-left py-2 px-3 font-semibold border-b">Book an Outstation Roundtrip Cab</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="py-2 px-3">Bangalore to Coorg road trip</td>
            <td className="py-2 px-3">254 km</td>
            <td className="py-2 px-3">6 hours</td>
            <td className="py-2 px-3 text-blue-600 cursor-pointer hover:underline">Bangalore to Coorg cabs</td>
          </tr>
          <tr className="border-b">
            <td className="py-2 px-3">Pune to Bhimashankar by road</td>
            <td className="py-2 px-3">124 km</td>
            <td className="py-2 px-3">4 hours</td>
            <td className="py-2 px-3 text-blue-600 cursor-pointer hover:underline">Pune to Bhimashankar cabs</td>
          </tr>
          <tr className="border-b">
            <td className="py-2 px-3">Dehradun to Delhi road trip</td>
            <td className="py-2 px-3">239 km</td>
            <td className="py-2 px-3">6 hours</td>
            <td className="py-2 px-3 text-blue-600 cursor-pointer hover:underline">Dehradun to Delhi cabs</td>
          </tr>
          <tr className="border-b">
            <td className="py-2 px-3">Bangalore to Mysore cab fares</td>
            <td className="py-2 px-3">282 km</td>
            <td className="py-2 px-3">7 hours</td>
            <td className="py-2 px-3 text-blue-600 cursor-pointer hover:underline">Bangalore to Mysore cab fares</td>
          </tr>
          <tr className="border-b">
            <td className="py-2 px-3">Jammu to Srinagar road trip</td>
            <td className="py-2 px-3">244 km</td>
            <td className="py-2 px-3">6 hours</td>
            <td className="py-2 px-3 text-blue-600 cursor-pointer hover:underline">Jammu to Srinagar cabs</td>
          </tr>
          <tr>
            <td className="py-2 px-3">Hyderabad to Goa road trip</td>
            <td className="py-2 px-3">667 km</td>
            <td className="py-2 px-3">15 hours</td>
            <td className="py-2 px-3 text-blue-600 cursor-pointer hover:underline">Hyderabad to Goa cabs</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <div className="max-w-4xl mx-auto px-4 sm:px-6 font-sans">
    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6">one-way taxi services by Txigo</h1>
    <p className="text-gray-600 mb-6">Txigo offers one-way taxi services for local, outstation, and airport transfers, allowing customers to choose any service based on their travel requirements and preferences.</p>

    <div className="mb-8">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">Outstation one-way cabs</h2>
      <p className="text-gray-600 mb-4">Txigo extends one-way taxi services to outstation and airport transfers, allowing customers to choose any service based on their travel requirements and budget.</p>
    </div>

    <div className="mb-8">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">Outstation one-way cabs</h2>
      <p className="text-gray-600 mb-4">Txigo's outstation one-way cabs are perfect for point-to-point trips, offering customers the freedom to choose any one-way car rental based on their travel itinerary and group size. We are also flexible with multiple stops, short detours, and breaks at popular destinations or eateries en route during the journey, guaranteeing a wholesome road trip experience combined with utmost safety and complete customer satisfaction.</p>
    </div>
    
    {/* Rest of the content sections... */}
    {/* (Follow the same pattern of adding responsive classes to all sections) */}
    
    <section className="py-10">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-semibold mb-6 border-t border-b border-gray-300 py-4">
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
            <a href="/corporate-car-rental" className="hover:underline">Corporate Car Rental</a>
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
  </div>
</div>

    </div>
  );
};

export default OneWayCabPage;
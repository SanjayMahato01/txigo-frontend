"use client";

import { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";

import { ArrowRight, Car, CheckCircle, Dog, Languages, Luggage } from "lucide-react";
import Link from "next/link";
import Image from 'next/image';
import LocalRentals from './LocalRentals';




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

const RentalCabPage = () => {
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
    ["North India", "South India"],
    ["West India", "East India"],
    ["Central India", ""]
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

          // Modify the title: remove 'one way' and 'taxi', then add 'rental'
          const originalTitle = item?.city?.title;
          const modifiedTitle = originalTitle
            .replace(/one way/gi, '')  // Remove 'one way' (case insensitive)
            .replace(/taxi/gi, '')      // Remove 'taxi' (case insensitive)
            .replace(/\s+/g, ' ')       // Clean up extra spaces
            .trim() + '';    // Add 'rental' at end

          const route = {
            route: modifiedTitle,
            price: `₹${Number(item?.city?.price) - 70}`,
            routeSlug: modifiedTitle.toLowerCase().replace(/\s+/g, '-')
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

  function setPagePrice(price: string) {
    sessionStorage.setItem('price', price)
    document.cookie = `price=${price}; path=/`;
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Top Banner */}
      <Card className="p-6 shadow-lg mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-gray-100 transition-all hover:shadow-xl hover:-translate-y-0.5">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-gray-800 bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            Explore Rental Cab Routes
          </h1>
          <p className="text-indigo-500/90 font-medium">
            Click on a route to view more details.
          </p>
        </div>
        <div className="mt-4 flex justify-end">
          <ArrowRight className="w-5 h-5 text-indigo-500" />
        </div>
      </Card>

      {/* Regional Pairs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {regionPairs.map((pair, index) => (
          <div key={index} className="flex flex-col gap-8">
            {pair.map((region) => (
              region && ( // Only render if region is not empty
                <div key={region}>
                  <h2 className="text-xl font-semibold mb-4">{region}</h2>
                  {oneWayRoutes[region] ? (
                    <Accordion type="single" collapsible>
                      {Object.entries(oneWayRoutes[region]).map(([city, routes]) => (
                        <AccordionItem key={city} value={city}>
                          <AccordionTrigger>{city}</AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2">
                              {routes.map((route, i) => (
                                <li
                                  key={i}
                                  className="border rounded hover:bg-gray-100 transition-colors duration-200"
                                  onClick={() => setPagePrice(route.price)}
                                >
                                  <Link href={`/local-car-rental/${route.routeSlug}`} className="flex justify-between p-2">
                                    <span>{route.route} Rental Cab</span>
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

      <LocalRentals />

    </div>
  );
};

export default RentalCabPage;
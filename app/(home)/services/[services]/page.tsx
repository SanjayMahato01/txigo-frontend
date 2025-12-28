'use client'

import { fetchHeading } from "@/actions";
import { BookingForm } from "@/components/BookingForm";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CustomerReviewSlider } from "@/components/customer-review";
import StatsSection from "@/components/StatasSection";
import TempoTravellers from "@/components/services/TempoTravellers";
import AirportTaxi from "@/components/services/AirportTaxi";
import CorporateRental from "@/components/services/CorporateRental";
import OutstationTaxi from "@/components/services/OutstationTaxi";
import LocalRentals from "@/components/services/LocalRentals";
import Head from "next/head";

type Heading = {
  title: string;
  description: string;
  headingType: string;
};

type MetaTags = {
  title: string;
  metaTitle: string;
  description: string;
  keywords: string;
};

const getMetaTags = (serviceName: string): MetaTags => {
  switch (serviceName) {
    case 'local-rentals':
      return {
        title: 'TXIGO- Your trusted Local Car Rentals at best rate',
        metaTitle: 'TXIGO- Your trusted Local Car Rentals partner',
        description: 'Book Local Car Rentals from all over India, one way drop taxi, local hourly car rental, airport taxi at best price. Price starts Rs. 7/Km',
        keywords: 'car rental, outstation cabs, airport taxi, cab services, car hire, taxi service, airport cab, car rental services, outstation taxi, taxigo, txigo, rent a car, hire a car, rent a car for a day, booking car rental, outstation car rental, cab rental, car rent for one day, rental booking, car rental online booking, car on rent for outstation, car rental outstation, car rental for outstation, car hire for outstation, car rental near me, book car with driver'
      };
    case 'outstation':
      return {
        title: 'TXIGO- Your trusted Intercity Cab at best rate',
        metaTitle: 'TXIGO- Your trusted Intercity Cab at best rate',
        description: 'Book Intercity Cab from all over India, one way drop taxi, local hourly car rental, airport taxi at best price. Price starts Rs. 7/Km',
        keywords: 'intercity cab, outstation cabs, airport taxi, cab services, car hire, taxi service, airport cab, car rental services, outstation taxi, taxigo, txigo, rent a car, hire a car, rent a car for a day, booking car rental, outstation car rental, cab rental, car rent for one day, rental booking, car rental online booking, car on rent for outstation, car rental outstation, car rental for outstation, car hire for outstation, car rental near me, book car with driver'
      };
    case 'corporate':
      return {
        title: 'TXIGO- Your trusted Corporate Cab at best rate',
        metaTitle: 'TXIGO- Your trusted Corporate Cab at best rate',
        description: 'Book Corporate Cab from all over India, one way drop taxi, local hourly car rental, airport taxi at best price. Price starts Rs. 7/Km',
        keywords: 'corporate cab, corporate outstation cabs, taxigo corporate, txigo corporate, rent a car for a day for corporate, booking corporate car rental, outstation car rental, car rental online booking, car rental outstation, book corporate car with driver'
      };
    case 'airport':
      return {
        title: 'TXIGO- Your trusted Airport Taxi at best rate',
        metaTitle: 'TXIGO- Your trusted Airport Taxi at best rate',
        description: 'Book Airport Taxi from all over India, one way airport taxi, local taxi for airport, airport taxi at best price. Price starts Rs. 7/Km',
        keywords: 'corporate airport taxi, taxigo airport taxi, txigo airport taxi, rent a airport taxi for a day for corporate, airport taxi booking, airport taxi for outstation, book airport taxi with driver'
      };
    case 'tempo-travellers':
      return {
        title: 'TXIGO- Tempo Travellers and Bus Rental Services',
        metaTitle: 'TXIGO- Tempo Travellers and Bus Rental Services',
        description: 'Book Tempo Travellers and Buses for group travel across India at best prices. Perfect for weddings, tours, and corporate events.',
        keywords: 'tempo traveller rental, bus rental, group travel, wedding transportation, tour bus, corporate bus rental, txigo tempo, taxigo bus'
      };
    default:
      return {
        title: 'TXIGO- Premium Car Rental Services',
        metaTitle: 'TXIGO- Premium Car Rental Services',
        description: 'Book premium car rental services across India at best prices. One way drops, local rentals, airport taxis and more.',
        keywords: 'car rental, taxi service, cab booking, outstation cabs, airport taxi'
      };
  }
};

export default function ServicesPage() {
  const [heading, setHeading] = useState<Heading | null>(null);
  const params = useParams();
  const serviceName = params?.services as string;

  useEffect(() => {
    const fetchData = async () => {
      const data: Heading = await fetchHeading("homeHeading");
      setHeading(data);
    };

    fetchData();
  }, []);

  const metaTags = getMetaTags(serviceName);

  const renderServiceComponent = () => {
    switch (serviceName) {
      case 'local-rentals':
        return <LocalRentals />;
      case 'outstation':
        return <OutstationTaxi />;
      case 'corporate':
        return <CorporateRental />;
      case 'airport':
        return <AirportTaxi />;
      case 'tempo-travellers':
        return <TempoTravellers />;
      default:
        return <div>Service not found</div>;
    }
  };

  const defaultType =
    serviceName === "local-rentals"
      ? "rental"
      : serviceName === "airport"
        ? "airport"
        : "one-way";

  return (
    <>
      <Head>
        <title>{metaTags.title}</title>
        <meta name="title" content={metaTags.metaTitle} />
        <meta name="description" content={metaTags.description} />
        <meta name="keywords" content={metaTags.keywords} />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={metaTags.metaTitle} />
        <meta property="og:description" content={metaTags.description} />
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content={metaTags.metaTitle} />
        <meta property="twitter:description" content={metaTags.description} />
      </Head>

      {serviceName !== "corporate" && (
        <>
          <div className="relative md:min-h-[100vh]">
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

            {/* Centered booking card */}
            <div className="flex flex-col items-center justify-center p-4 space-y-8 text-center min-h-[70vh]">
              {/* Enhanced Heading Text */}
              <div className="space-y-4">
                <h1 className="text-md md:text-6xl font-extrabold text-white mb-4 drop-shadow-xl">
                  <span className="bg-clip-text">
                    {heading?.title}
                  </span>
                </h1>
              </div>

              {/* Booking Form Card */}
              <div className="w-full max-w-6xl rounded-xl">
                <div className="w-full">
                  <BookingForm defaultType={defaultType} />
                </div>
              </div>
            </div>

            <section className="rounded-xl my-3 p-2 md:my-6 shadow-md max-w-3xl mx-auto text-center flex items-center justify-center gap-4">
              {/* Left leaf image */}
              <Image src="/rightLeaf.png" alt="Left Leaf" height={20} width={20} className="object-contain" />

              {/* Text with responsive sizing */}
              <h2 className="text-[12px] sm:text-sm md:text-lg lg:text-2xl font-extrabold tracking-wide text-white whitespace-nowrap overflow-hidden text-ellipsis">
                India's Top Rated Car Rental Service
              </h2>

              {/* Right leaf image */}
              <Image src="/leftLeaf.png" alt="Right Leaf" height={20} width={20} className="object-contain" />
            </section>
          </div>

          <StatsSection />

          <CustomerReviewSlider />

          <section className="w-full mt-12">
            <div className="w-[70%] max-w-screen-xl mx-auto text-center rounded-xl px-4 py-6 bg-white border border-blue-500 shadow-[0_0_35px_8px_rgba(59,130,246,0.6)]">
              <h2 className="text-3xl font-semibold text-gray-800 mb-6 pb-2 border-t-4 border-b-4 border-blue-500 inline-block px-6">
                Featured In
              </h2>

              <div className="flex flex-wrap justify-center items-center gap-6 mt-4">
                <img
                  src="/business-standred.png"
                  alt="Featured in Business Standard"
                  className="h-24 md:h-28 object-contain px-2"
                />
                <img
                  src="/mint.png"
                  alt="Featured in Mint"
                  className="h-20 md:h-24 object-contain px-2"
                />
                <img
                  src="/hindustan-times.png"
                  alt="Featured in Hindustan Times"
                  className="h-24 md:h-28 object-contain px-2"
                />
              </div>
            </div>
          </section>
        </>
      )}

      {renderServiceComponent()}
    </>
  );
}
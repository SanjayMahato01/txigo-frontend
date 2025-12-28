'use client'

import { fetchHeading } from "@/actions"
import { AppReviews } from "@/components/AppReviews"
import BlogGallery from "@/components/BlogGallery"
import { BlogSection } from "@/components/BlogSection"
import { BookingForm } from "@/components/BookingForm"
import BotpressChat from "@/components/BotpressChat"
import { OurServices } from "@/components/OurServices"
import Image from "next/image"
import { useEffect, useState } from "react"

type Heading = {
  title: string;
  description: string;
  headingType: string;
};


export default function HomePage() {
  const [heading, setHeading] = useState<Heading | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const data: Heading = await fetchHeading("homeHeading");
      setHeading(data);
    };

    fetchData();
  }, []);


  return (
    <>
      <div className="relative h-full md:h-100">

        {/* Full-screen background image */}
        <div className="absolute inset-0 -z-10 w-full h-full">
          <Image
            src="/banner.jpg"
            alt="txigo-cab-booking-banner"
            fill
            priority
            quality={100}
            className="object-cover"
            sizes="100vw"
          />
        </div>


        {/* Centered booking card */}
        <div className="flex flex-col items-center  p-2 md:p-4 space-y-2 md:space-y-4 text-center min-h-[40vh] md:min-h-[60vh]">
          {/* Heading Text */}
          <div className="mt-2 md:mt-0">
            <h3 className="text-sm md:text-4xl lg:text-5xl font-extrabold text-white drop-shadow-xl">
              <span className="bg-clip-text text-white">
                SERVICES ACROSS 2500+ CITIES
              </span>
            </h3>
          </div>

          {/* Booking Form Card */}
          <div className="w-full max-w-md sm:max-w-xl md:max-w-4xl lg:max-w-6xl rounded-xl shadow-lg md:shadow-2xl transition-all duration-300">
            <div className="w-full">
              <BookingForm />
            </div>
          </div>

          {/* Leaf section - improved spacing */}
          <section className="rounded-xl pb-8 md:pb-0 md:mt-5  max-w-xs sm:max-w-md md:max-w-3xl mx-auto text-center flex items-center justify-center gap-1 md:gap-1">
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



        {/* Floating Review Section */}
        <div className="block absolute bottom-[-5rem] sm:bottom-[-4rem] md:bottom-[-3rem] left-1/2 transform -translate-x-1/2 w-full max-w-[90vw] md:max-w-2xl lg:max-w-4xl -z-10">
          <AppReviews />
        </div>

      </div>
      {/* Other sections */}
      {/* <div className="md:hidden z-20 w-full p-2">
        <AppReviews />
      </div> */}
      <div className="mt-20">
        <BlogGallery />
        <OurServices />
        <BlogSection />
      </div>
      <BotpressChat />
    </>
  )
}

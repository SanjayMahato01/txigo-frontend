
import AirportCarListingPage from "@/pages/airportCarListing";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: '',
  description: '',
  keywords: [

  ],

  alternates: {
    canonical: '',
  },
  robots: {
    index: false,
    follow: false,
  },

}

export default function AirportPage() {
  return (

    <Suspense fallback={"Loading..."}>
      <AirportCarListingPage />
    </Suspense>

  )
}

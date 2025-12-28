

import OneWayCarListing from "@/pages/oneWayCarListing";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "",
  description:
    ",",
  keywords: [
  
  ],
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "",
  },
  metadataBase: new URL("https://www.txigo.com"),
  other: {
    copyright: "",
  },
};

export default function OneWayBooking() {
  return (

     <Suspense fallback={"<div>Loading..</div>"}>
      <OneWayCarListing/>
    </Suspense>
  
  )
}

import StaticTaxiService from "@/components/services/StaticTaxiSerrvice";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book Taxi Service near You @7 km",
  description:
    "",
   keywords: [

  ],
  alternates: {
    canonical: "https://www.txigo.com/taxi-service",
  },
  other: {
    copyright: "2025 Txigo.Com All rights reserved",
  },
    robots: {
    index: true,
    follow: true,
  },
};

const TaxiServicePage = () => {
  return (
    <>
     <StaticTaxiService/>
    </>
  )
}

export default TaxiServicePage

import TempoTravellerCabPage from "@/components/services/TempoTraveller"
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "",
  description:
    "",
  keywords: [
  
  ],
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: ""
  },
  metadataBase: new URL("https://www.txigo.com"),
  other: {
    copyright: "",
  },

};


const TempoTraveller = () => {
  return (
    <>
      <TempoTravellerCabPage/>
    </>
  )
}

export default TempoTraveller

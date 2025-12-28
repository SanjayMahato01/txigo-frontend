import AirportCabPage from "@/components/services/AirportCabs"
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "",
  description:
    "",
  keywords: [
  
  ],

  alternates: {
    canonical: ""
  },
    robots: {
    index: false,
    follow: false,
  },


};
const AirportCabsPage = () => {
  return (
    <>
      <AirportCabPage/>
    </>
  )
}

export default AirportCabsPage
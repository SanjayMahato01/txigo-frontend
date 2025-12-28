import RentalCabPage from "@/components/services/RentalCab"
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

const RentalCabs = () => {
  return (
    <>
      <RentalCabPage/>
    </>
  )
}

export default RentalCabs

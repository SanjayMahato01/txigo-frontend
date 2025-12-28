import OutstationCabPage from "@/components/services/OutstationCab"
import { Metadata } from "next";

export const metadata: Metadata = {
  title: " ",
  description:
    "",
  keywords: [
  
  ],
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "https://www.txigo.com/outstation-cab",
  },
  metadataBase: new URL("https://www.txigo.com"),
  other: {
    copyright: "",
  },


};
const OutStationCab = () => {
  return (
    <>
      <OutstationCabPage/>
    </>
  )
}

export default OutStationCab

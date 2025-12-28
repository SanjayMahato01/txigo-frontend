import CityDriverPage from "@/components/driver/CityDriverComponent"
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Txigo",
  description: "",
    robots: {
    index: false,
    follow: false,
  },
};

const CityDriver = () => {
  return (
    <>
      <CityDriverPage />
    </>
  )
}

export default CityDriver
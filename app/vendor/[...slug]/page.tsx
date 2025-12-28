import VendorPartnerPage from "@/components/vendor/VendorPartnerPage";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Txigo",
  description: "",
    robots: {
    index: false,
    follow: false,
  },
};

const VendorPartner = () => {
  return (
    <Suspense fallback="Loading...">
      <VendorPartnerPage />
    </Suspense>
  )
}

export default VendorPartner
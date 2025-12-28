import UploadVendorDetails from "@/components/vendor/vendorDetails"
import { Metadata } from "next"
import { Suspense } from "react"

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

export default function VendorDetails() {
  return (
       <Suspense fallback={"<div>Loading...</div>"}>
        <UploadVendorDetails/>
    </Suspense>
  )
}

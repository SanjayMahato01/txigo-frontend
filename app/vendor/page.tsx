import PartnerPage from "@/components/DriverPageComponent"
import { Suspense } from "react"

const VendorPage = () => {
  return (
    <Suspense fallback="loading...">
      <PartnerPage/>
    </Suspense>
  )
}

export default VendorPage

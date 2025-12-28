import PartnerPage from "@/components/DriverPageComponent";
import { Suspense } from "react";

const DriverPage = () => {
  return (
    <Suspense fallback={"Loading..."} >
      <PartnerPage/>
    </Suspense>
  )
}

export default DriverPage

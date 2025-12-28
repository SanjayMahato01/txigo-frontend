import DriverPage from "@/components/driver/driverMain"
import { Suspense } from "react"

const DriverNEW = () => {
  return (
    <Suspense fallback="Loading..." >
      <DriverPage/>
    </Suspense>
  )
}

export default DriverNEW




import BookingPage from "@/pages/bookingPage";
import { Suspense } from "react";

export default function Booking() {
  return (
  
     <Suspense fallback={"Loading.."}>
      <BookingPage/>
    </Suspense>
  
  )
}

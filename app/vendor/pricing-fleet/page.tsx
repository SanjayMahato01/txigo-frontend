"use client"

import PricingFleet from "@/components/vendor/pricingFleet"
import { Suspense } from "react"

export default function PricingFleetPage() {
  return (
    <Suspense fallback="Loading">
      <PricingFleet/>
    </Suspense>
  )
}

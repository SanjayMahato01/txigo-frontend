"use client"

import { withDriverAuth } from "@/components/driver/DriverAuthWrapper"
import Layout from "@/components/driver/DriverLayout"
import EarningsComponent from "@/components/driver/EarningsComponent"

const DriverEarnings = () => {
  return (
    <Layout activePath="/driver/earnings">
      <EarningsComponent />
    </Layout>
  )
}

export default withDriverAuth(DriverEarnings)

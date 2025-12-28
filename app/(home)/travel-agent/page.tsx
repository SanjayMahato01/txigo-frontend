import TravelAgent from "@/pages/trvelAgent"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: 'BE a TXIGO Agent | Earn upto 1.5 Lakh per month',
  description:
    '',
  keywords: [

  ],
  alternates: {
    canonical: 'https://www.txigo.com/travel-agent',
  },
  other: {
    copyright: "2025 Txigo.Com All rights reserved",
  },
  robots: {
    index: true,
    follow: true,
  },
}

const TravelAgentPage = () => {
  return (
    <>
      <TravelAgent />
    </>
  )
}

export default TravelAgentPage

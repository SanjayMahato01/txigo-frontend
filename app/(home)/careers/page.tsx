import CareersComponentPage from "@/components/careerComponent"
import { Metadata } from "next";


export const metadata: Metadata = {
  title: "CAREER in TXIGO - Join Our Team",
  description:
    "We're looking for talented individuals to help us build amazing products. Send your cv at hr@txigo.com",
  keywords: [
  
  ],

  alternates: {
    canonical: "https://www.txigo.com/careers",
  },
   other: {
    copyright: "2025 Txigo.Com All rights reserved",
  },
    robots: {
    index: true,
    follow: true,
  }

};
const CareersPage = () => {
  return (
    <>
      <CareersComponentPage/>
    </>
  )
}

export default CareersPage

import CorporateRental from '@/components/services/CorporateRental'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: "TXIGO's Corporate Program - A Taxi for all your Transport needs",
  description: '',
  keywords: [
  ],
  alternates: {
    canonical: 'https://www.txigo.com/corporate-car-rental',
  },
  other: {
    copyright: "2025 Txigo.Com All rights reserved",
  },
  robots: {
    index: true,
    follow: true,
  },

}

const CorporateCarRental = () => {
  return (
    <>
      <CorporateRental />
    </>
  )
}

export default CorporateCarRental

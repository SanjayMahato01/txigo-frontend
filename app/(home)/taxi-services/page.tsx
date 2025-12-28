import TaxiService from '@/components/services/taxiService'
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "",
  description:
    "",
  keywords: [
  
  ],
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "https://www.txigo.com/taxi-services",
  },

};


const TaxiServicePage = () => {
  return (
    <>
      <TaxiService/>
    </>
  )
}

export default TaxiServicePage

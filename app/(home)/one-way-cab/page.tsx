import OneWayCabPage from '@/components/services/OneWayCabs'
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "All India One Way taxi services by TXIGO",
  description: "",
  keywords: [

  ],
  alternates: {
    canonical: `https://www.txigo.com/one-way-cab`, 
  },
  other: {
    copyright: "2025 Txigo.Com All rights reserved",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const OneWayCab = () => {
  return (
    <>
      <OneWayCabPage />
    </>
  )
}

export default OneWayCab

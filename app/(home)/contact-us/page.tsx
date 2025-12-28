
import ContactUs from "@/pages/contactUs";
import { Metadata } from "next";


export const metadata: Metadata = {
  title: 'TXIGO - Contact Us',
  description: 'Contact us at support@txigo.com or directly call us at 9088485930',
  keywords: [
    
  ],
  alternates: {
    canonical: 'https://www.txigo.com/contact-us',
  },
  other: {
    copyright: "2025 Txigo.Com All rights reserved",
  },

  robots: {
    index: true,
    follow: true,
  },
};


export default function Contact() {
  return (
    <>
      <ContactUs />
    </>
  )
}

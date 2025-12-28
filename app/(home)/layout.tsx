import Navbar from "@/components/Navbar";
import Footer from "@/components/footer";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "TXIGO -India’s Largest Intercity Cabs and Airport Taxi Services",
  description:
    "Txigo, an online cab booking aggregator, is redefining road travel with reliable, premium Intercity, Local car rental services and airport cab services",
  keywords: [
    "txigo",
    "txigo.com",
    "txigo cab",
    "txigo taxi",
    "txigo intercity",
    "txigo cab booking platform",
    "taxigo"
  ],

  other: {
    copyright: "2025 Txigo.Com All rights reserved",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (

    <>
      <Navbar />
      {children}

      <Footer />
    </>

  );
}

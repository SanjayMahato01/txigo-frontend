
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: '',
  description: '',
  keywords: [
   
  ],

  alternates: {
    canonical: '',
  },
    robots: {
    index: false,
    follow: false,
  },

}


export default function driverLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (

    <>
        {children}
    </>

  );
}

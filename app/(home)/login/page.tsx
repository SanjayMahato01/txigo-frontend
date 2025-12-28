


import LoginPage from "@/pages/LoginPage";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "TXIGO - India’s Largest Intercity Cabs and Airport Taxi",
  description:
    "Txigo,",
  keywords: [
  
  ],
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "https://www.txigo.com/login",
  },
 
};


export default function Login() {
  return (
    <Suspense fallback={"Loading..."}>
      <LoginPage/>
    </Suspense>
  )
}

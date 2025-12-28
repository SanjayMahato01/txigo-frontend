
import { AlertCart } from "@/components/blog/alertChart";
import Navbar from "@/components/blog/nav";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "Txigo",
  description: "Txigo",
};

export default function blogLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (

    <>
    <Navbar/>
    <div className="">
        {children}
    </div>
      <AlertCart/>
    </>

  );
}


import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "Txigo",
  description: "Txigo",
};

export default function UserLayout({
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

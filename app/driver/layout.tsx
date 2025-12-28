
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "Txigo",
  description: "",
    robots: {
    index: false,
    follow: false,
  },
};

export default function driverPageLayout({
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

import ClientAdminLayout from "@/components/admin/clientAdminlayout";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "",
  description:
    ",",
  keywords: [
  
  ],
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "",
  },
 
};


export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <ClientAdminLayout>{children}</ClientAdminLayout>;
}

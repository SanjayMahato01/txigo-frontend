"use client";

import { VendorSidebar } from "./Sidebar";
import { MobileVendorSidebar } from "./MobileSidebar";
import { useEffect, useState } from "react";
import { fetchLoggedInVendor } from "@/actions";

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const [vendorState, setVendorState] = useState<string | null>(null);
  const [vendorId, setVendorId] = useState<string | null>(null);

  const [notificationCount, setNotificationCount] = useState(0)


  useEffect(() => {

    const getVendor = async () => {
      try {
        const data = await fetchLoggedInVendor();
        if (data?.vendor) {

          setVendorState(data.vendor.state);
          setVendorId(data.vendor._id)
        } else {
          console.warn("No vendor logged in");
        }
      } catch (error) {
        console.error('Error fetching vendor data:', error);
      }
    };

    getVendor();
  }, []);

  const addressCache = new Map<string, string>(); // address => state

  useEffect(() => {
    if (!vendorState) return;

    const verifyAddress = async (address: string): Promise<boolean> => {
      if (!vendorState || !address) return false;

      // ✅ Use cached result if available
      const cachedState = addressCache.get(address);
      if (cachedState) {
        return cachedState.toLowerCase() === vendorState.toLowerCase();
      }

      try {
        const response = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`);
        if (!response.ok) throw new Error('Geocoding failed');

        const { state } = await response.json();

        if (state) {
          addressCache.set(address, state); // ✅ Cache the result
          return state.toLowerCase() === vendorState.toLowerCase();
        }

        return false;
      } catch (error) {
        console.error("Geocoding failed, falling back to local check", error);
        return address.toLowerCase().includes(vendorState.toLowerCase());
      }
    };

    const fetchUnassignedOrders = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/orders/unassignedOrders/${vendorId}`);
        const data = await response.json();

        if (!data.success) throw new Error("Failed to fetch orders");

        const filteredOrders: any[] = [];
        const batchSize = 5;

        for (let i = 0; i < data.data.length; i += batchSize) {
          const batch = data.data.slice(i, i + batchSize);
          const results = await Promise.all(
            batch.map(async (order: any) => {
              const isValid = await verifyAddress(order.pickup);
              return isValid ? order : null;
            })
          );
          filteredOrders.push(...results.filter(Boolean));
        }

        console.log("Filtered Orders:", filteredOrders);
        setNotificationCount(filteredOrders.length);
      } catch (error) {
        console.error("Failed to process orders:", error);
        setNotificationCount(0); // optional fallback
      }
    };

    fetchUnassignedOrders(); // 🔁 Initial fetch

    const interval = setInterval(fetchUnassignedOrders, 30000); // ⏱️ Poll every 12s
    return () => clearInterval(interval); // 🧹 Clean up on unmount

  }, [vendorState]);


  return (
    <div className="min-h-screen w-full">
      {/* Desktop Layout */}
      <div className="hidden md:grid md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] w-full">
        <VendorSidebar notificationCount={notificationCount} />
        <div className="flex flex-col">

          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <MobileVendorSidebar />
          <div className="w-full flex-1">
            <h1 className="text-lg font-semibold">Dashboard</h1>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

"use client";

import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet";
import { Menu } from "lucide-react";
import { VendorSidebar } from "./Sidebar";

export const MobileVendorSidebar = () => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="shrink-0 md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="p-0 w-[260px] bg-gray-50/80 backdrop-blur-sm"
      >
        {/* Visually hidden heading for accessibility */}
        <h2 className="sr-only">Navigation Menu</h2>

        <div className="h-full overflow-y-auto">
          <VendorSidebar />
        </div>
      </SheetContent>
    </Sheet>
  );
};

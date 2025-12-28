"use client"

import Link from "next/link";

import { Menu } from "lucide-react";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter(); 

  // Helper function to handle navigation
  const navigateTo = (path: string) => {
    router.push(path);
  };

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo on the left */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/">
              <Image
                src="/txigo-logo.jpg"
                alt="Txigo Logo"
                width={120}
                height={40}
                className="h-10 w-auto"
              />
            </Link>
          </div>

          {/* Desktop Navigation - Links on the right */}
          <div className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => navigateTo("/")}
              className="text-gray-700 hover:text-primary transition-colors"
            >
              Book a Cab
            </button>
            <button
              onClick={() => navigateTo("/blog/category/travel-guides")}
              className="text-gray-700 hover:text-primary transition-colors"
            >
              Travel Guides
            </button>
            <button
              onClick={() => navigateTo("/blog/category/offbeat")}
              className="text-primary font-medium"
              aria-current="page"
            >
              Offbeat
            </button>
            <button
              onClick={() => navigateTo("/blog/web-stories")}
              className="text-gray-700 hover:text-primary transition-colors"
            >
              Web Stories
            </button>
          </div>

          {/* Mobile Navigation Trigger - On the right */}
          <div className="md:hidden flex items-center">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="focus-visible:ring-0 focus-visible:ring-offset-0"
                >
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col space-y-4 mt-8">
                  <div className="mb-6">
                    <Image
                      src="/txigo-logo.jpg"
                      alt="Txigo Logo"
                      width={120}
                      height={40}
                      className="h-10 w-auto"
                    />
                  </div>
                  <button
                    onClick={() => navigateTo("/")}
                    className="text-gray-700 hover:text-primary transition-colors text-lg text-left"
                  >
                    Book a Cab
                  </button>
                  <button
                    onClick={() => navigateTo("/blog/category/travel-guides")}
                    className="text-gray-700 hover:text-primary transition-colors text-lg text-left"
                  >
                    Travel Guides
                  </button>
                  <button
                    onClick={() => navigateTo("/blog/category/offbeat")}
                    className="text-primary font-medium text-lg text-left"
                    aria-current="page"
                  >
                    Offbeat
                  </button>
                  <button
                    onClick={() => navigateTo("/blog/web-stories")}
                    className="text-gray-700 hover:text-primary transition-colors text-lg text-left"
                  >
                    Web Stories
                  </button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export function AlertCart() {
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [hasShownInitially, setHasShownInitially] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Show immediately on first load
    if (!hasShownInitially) {
      setIsVisible(true);
      setHasShownInitially(true);
    }

    // Then setup interval to show every 10 seconds after closing
    const interval = setInterval(() => {
      if (!isVisible) {
        setIsVisible(true);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isVisible, hasShownInitially]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end pointer-events-none p-2 sm:p-4">
      <div
        className={`relative pointer-events-auto transition-all duration-300 ease-in-out w-full max-w-sm sm:max-w-md ${isClosing
            ? "translate-y-full opacity-0 scale-95"
            : "translate-y-0 opacity-100 scale-100"
          }`}
      >
        {/* Outer glow effect */}
        <div className="absolute inset-0 rounded-xl bg-amber-500/10 blur-xl -z-10" />

        {/* Main card with multiple shadow layers */}
        <div className="relative bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-xl 
      shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_10px_15px_-3px_rgba(0,0,0,0.2),0_4px_6px_-4px_rgba(0,0,0,0.2)]
      dark:shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_10px_15px_-3px_rgba(0,0,0,0.3),0_4px_6px_-4px_rgba(0,0,0,0.3)]
      border border-gray-200/80 dark:border-gray-700/80 w-full 
      transform transition-all duration-300 backdrop-blur-sm
      before:absolute before:inset-0 before:rounded-xl before:pointer-events-none before:bg-gradient-to-br before:from-white/30 before:to-transparent dark:before:from-gray-900/30">

          <button
            onClick={handleClose}
            className="absolute top-2 right-2 sm:top-3 sm:right-3 p-1 sm:p-1.5 rounded-full hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors duration-200 hover:rotate-90 shadow-sm"
            aria-label="Close alert"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5 text-rose-500 dark:text-rose-400" />
          </button>

          <div className="flex items-start gap-3 sm:gap-4">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12">
              {/* Logo with multiple shadow layers */}
              <div className="absolute inset-0 rounded-lg bg-white dark:bg-gray-800 shadow-[0_2px_8px_rgba(0,0,0,0.15),0_4px_12px_rgba(0,0,0,0.1)]" />
              <Image
                src="/favicon.ico"
                alt="Txigo Logo"
                width={40}
                height={40}
                className="relative rounded-lg w-10 h-10 sm:w-12 sm:h-12"
              />
              <div className="absolute inset-0 rounded-lg shadow-[inset_0_0_8px_rgba(0,0,0,0.1)]" />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-xl sm:text-2xl mb-1 sm:mb-2 text-gray-900 dark:text-white">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-500 to-amber-600">
                  Txigo
                </span>{" "}
                Premium Rentals
              </h3>
              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 mb-3 sm:mb-4">
                Your luxury ride awaits! Book now for exclusive deals.
              </p>

              <Button
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white py-3 sm:py-4 text-base sm:text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02]"
                onClick={() => router.push("/")}
              >
                Book Your Dream Car →
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
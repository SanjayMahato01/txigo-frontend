"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Button } from "./ui/button";

interface Review {
  id: number;
  name: string;
  role: string;
  comment: string;
  rating: number;
  image: string;
  alt : string
}

export function CustomerReviewSlider({page} : {page? : string}) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const reviews: Review[] = [
    {
      id: 1,
      name: "Ramesh Kulkarni",
      role: "Marketing Director",
      comment:
        "My ride from Ahmedabad to Sanand with Txigo was smooth and punctual. The driver was polite, and the cab was clean and well-maintained. No hidden charges and real-time updates made it stress-free.",
      rating: 5,
      image: "/banner.jpg",
      alt : `txigo-${page}-reviews`
    },
    {
      id: 2,
      name: "Neha Agarwal",
      role: "CTO, TechStart",
      comment:
        "Txigo made my Jaipur to Kishangarh trip relaxing and reliable. I was thrilled they offered pet-friendly cabs, and the driver was accommodating and courteous. Booking was quick, and service was top-notch.",
      rating: 5,
      image: "/banner.jpg",
      alt : `txigo-${page}-reviews`
    },
    {
      id: 3,
      name: "Aftab Hussain",
      role: "Freelance Designer",
      comment:
        "I booked a premium cab from Nagpur to Wardha, and Txigo delivered excellence. The car was luxurious, the driver professional, and the fare was fixed. This is the kind of service every intercity traveler needs.",
      rating: 5,
      image: "/banner.jpg",
      alt : `txigo-${page}-reviews`
    },
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === reviews.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  };

  // Auto-slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => clearInterval(interval); // Cleanup on unmount
  }, [currentSlide]);

  return (
    <div
      className="relative w-[90%] md:w-[80%] mx-auto rounded-xl overflow-hidden min-h-[400px]"
      style={{
        backgroundImage: "url('/banner.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="backdrop-blur-sm bg-black/30 p-8 md:p-12">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Image on left */}
          <div className="w-full md:w-1/2 lg:w-2/5">
            <div className="rounded-lg overflow-hidden shadow-2xl">
              <img
                src={reviews[currentSlide].image}
                alt={reviews[currentSlide].alt}
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

          {/* Review on right */}
          <div className="w-full md:w-1/2 lg:w-3/5 text-white">
            <div className="space-y-6">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < reviews[currentSlide].rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>

              <blockquote className="text-lg md:text-xl lg:text-2xl font-medium leading-relaxed">
                "{reviews[currentSlide].comment}"
              </blockquote>

              <div>
                <p className="font-bold text-xl">{reviews[currentSlide].name}</p>
                <p className="text-gray-200">{reviews[currentSlide].role}</p>
              </div>

              {/* Navigation dots */}
              <div className="flex gap-2">
                {reviews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentSlide
                        ? "bg-white w-6"
                        : "bg-gray-400"
                    }`}
                    aria-label={`Go to review ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation arrows */}
        <Button
          variant="ghost"
          size="icon"
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 text-white rounded-full"
        >
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 text-white rounded-full"
        >
          <ChevronRight className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}

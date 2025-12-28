import { Card } from "@/components/ui/card";
import { Car, MapPin, Clock, ShieldCheck, CircleDollarSign, CalendarCheck, Navigation, Plane, Smile, Route, BadgeCheck } from 'lucide-react';

export function OurServices() {
  const services = [
    {
      title: "Oneway Cabs",
      description: "With access to over 1.5 million one-way routes across the country, Txigo makes sure no destination is out of reach. Pay only for the one-way cab services when you travel, no return fare and no hidden charges. Just reliable rides at unbeatable rates. Wherever you need to be, Txigo will take you there.",
      image: "/one-way.png",
      alt : "txigo-oneway-cab-service",
      icon: <Route className="w-5 h-5 text-white" />,
      features: [
        { image: "/icons/1.png", text: "15 Lakh Routes",alt : "txigo-oneway-cab-15-lakh-routes" },
        { image: "/icons/2.png", text: "Lowest Fares", alt:"txigo-oneway-cab-lowest-fares" },
        { image: "/icons/3.png", text: "All Inclusive Prices", alt:"txigo-oneway-cab-all-inclusive-prices" }
      ]
    },
    {
      title: "Roundtrip Cabs",
      description: "Embark on a seamless journey with Txigo's premium roundtrip services, crafted to offer unmatched comfort right from your doorstep to your destination and back. Our professional chauffeurs are more than just drivers; they're thoughtful travel companions committed to making .",
      image: "/round-trip.png",
      alt : "txigo-roundtrip-cab-service",
      icon: <Car className="w-5 h-5 text-white" />,
      features: [
        { image: "/icons/5.png", text: "Expert Chauffeurs",alt:"txigo-roundtrip-cab-expert-chauffeurs" },
        { image: "/icons/6.png", text: "Safety Certified",alt:"txigo-roundtrip-cab-safety-certified" },
        { image: "/icons/money.png", text: "Multiple Stops", alt:"txigo-roundtrip-cab-multiple-stops" }
      ]
    },
    {
      title: "Hourly Rentals",
      description: "Whether it's a back-to-back business meeting or a day of shopping and errands, Txigo's flexible hourly rental cabs are at your service. Choose from 4 hours rentals to 8 hours or 12 hours rental packages to match your pace. With a professional chauffeur at the wheel, explore your city with ease.",
      image: "/local.png",
      alt : "txigo-hourly-rental-cab-service",
      icon: <Clock className="w-5 h-5 text-white" />,
      features: [
        { image: "/icons/6.png", text: "Flexible Packages", alt:"txigo-hourly-rental-flexible-packges"},
        { image: "/icons/10.png", text: "Cab At Your Disposal", alt:"txigo-hourly-rental-cab-at-your-disposal"},
        { image: "/icons/3.png", text: "Multiple Stops", alt:"txigo-hourly-rental-multiple-stops"}
      ]
    },
    {
      title: "Airport Transfers",
      description: "At Txigo, we care about your journey as much as you do. Whether you're catching a flight or boarding a train, our dependable airport and station transfer services ensure you're always on time. Available across major hubs in the country, our professional chauffeurs offer seamless pickups and drops.",
      image: "/airport.png",
      alt : "txigo-airport-transfers-cab-service",
      icon: <Plane className="w-5 h-5 text-white" />,
      features: [
        { image: "/icons/13.png", text: "Reliability Guaranteed",alt:"txigo-airport-transfers-reliability-guaranteed" },
        { image: "/icons/6.png", text: "Lowest Fares",alt:"txigo-airport-transfers-lowest-fares"  },
        { image: "/icons/1.png", text: "Courteous Chauffeurs",alt:"txigo-airport-transfers-courteous-chauffeurs" }
      ]
    }
  ];

  return (
    <section className="container mx-auto px-4">
      {/* Heading */}
      <div className="text-center mb-8">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold uppercase whitespace-nowrap">
          OUR SERVICES
        </h2>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
        {services.map((service, index) => (
          <Card
            key={index}
            className="group relative overflow-hidden py-0 hover:shadow-lg transition-all duration-300 flex flex-col h-full mx-1 sm:mx-0"
          >
            {/* Image */}
            <div className="h-32 sm:h-40 relative overflow-hidden pb-0">
              <img
                src={service.image}
                alt={service.alt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute bottom-2 right-2 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-sky-500 shadow-sm flex items-center justify-center z-10">
                {service.icon}
              </div>
            </div>

            {/* Content */}
            <div className="px-2 sm:px-4 flex flex-col flex-grow">
              {/* Title */}
              <h2 className="text-xs sm:text-sm md:text-base font-bold text-center -mt-4  md:mt-0 mb-1 sm:mb-2 line-clamp-1">
                {service.title}
              </h2>

              {/* Description */}
              <p className="text-[8px] sm:text-[9px] md:text-sm text-gray-600 mb-2 sm:mb-4 text-justify hyphens-auto break-words leading-tight min-h-[50px] sm:min-h-[72px]">
                {service.description}
              </p>

              {/* Feature Images */}
              <div className="mt-auto flex justify-between items-start border-t border-gray-200 pt-2 sm:pt-3 gap-1 sm:gap-2">
                {service.features.map((feature, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center justify-start flex-1 text-center min-h-[50px] sm:min-h-[60px]"
                  >
                    {/* Image */}
                    <div className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 flex items-center justify-center mb-0 sm:mb-1 shrink-0">
                      <img
                        src={feature.image}
                        alt={feature.alt}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Text */}
                    <span className="text-[6px] xs:text-[8px] sm:text-[10px] md:text-[11px] font-bold leading-tight text-center break-words max-w-[40px] xs:max-w-[50px] sm:max-w-[60px] line-clamp-2">
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
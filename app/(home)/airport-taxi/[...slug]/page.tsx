import AirportCabs from "@/components/services/AirportCabComponent"
import { createMetadata } from "@/lib/url";

const formatCitiesFromSlug = (slug: string) => {
  
  const cleanedSlug = slug.split('-outstation-taxi')[0];
  const citiesPart = cleanedSlug.replace('-to-', '|');

  // Step 3: Extract city names (first and second part)
  const [fromRaw, toRaw] = citiesPart.split('|');

  // Step 4: Capitalize first letter of each word
  const capitalize = (word: string) =>
    word
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');

  const fromCity = capitalize(fromRaw);
  const toCity = capitalize(toRaw);

  return { fromCity, toCity };
};

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const {slug}= await params
  const path = `/airport-taxi/${slug}`;
   const { fromCity, toCity } = formatCitiesFromSlug(slug[0]);

  return createMetadata({
    title: `Book Airport Taxi Service from ${fromCity} to ${toCity} `, // Optional dynamic title
    description: `Book Airport Taxi Service from ${fromCity} to ${toCity} best deal, Call @9088485930`,
    keywords: [`${fromCity.toLowerCase()} to ${toCity.toLowerCase()} taxi for airport`, ` airport taxi from ${fromCity.toLowerCase()} to ${toCity.toLowerCase()}`],
    robots: {
      index: true,
      follow: true,
    },
    path,
  });
}

const AirportCabBooking = () => {
  return (
    <>
      <AirportCabs/>
    </>
  )
}

export default AirportCabBooking
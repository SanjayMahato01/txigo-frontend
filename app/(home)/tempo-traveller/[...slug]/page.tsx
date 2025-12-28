import TempoTravellerCabPage from "@/components/services/TempoTravellerComponent"
import { createMetadata } from "@/lib/url";
import { cookies } from "next/headers";

function cleanPrice(rawPrice: string): string {
  const number = rawPrice.replace(/[^\d]/g, '');
  return `${number}`;
}

const formatCitiesFromSlug = (slug: string) => {

  const cleanedSlug = slug.split('-tempo-travellers')[0];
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
  const { slug } = await params
  const path = `/tempo-travellers/${slug}`;
  const { fromCity, toCity } = formatCitiesFromSlug(slug[0]);

  const cookieStore = await cookies();
  let price = cookieStore.get('price')?.value ?? '₹3667';
  price = cleanPrice(price);

  return createMetadata({
    title: `Rent a Tempo Traveler from ${fromCity} to ${toCity} @${price}`, // Optional dynamic title
    description: `Book a Tempo Traveler from ${fromCity} to ${toCity} at best deal, Call @9088485930`,
    keywords: [],
    robots: {
      index: true,
      follow: true,
    },
    path,
  });
}


const TempoTravellerBook = () => {
  return (
    <>
      <TempoTravellerCabPage />
    </>
  )
}

export default TempoTravellerBook
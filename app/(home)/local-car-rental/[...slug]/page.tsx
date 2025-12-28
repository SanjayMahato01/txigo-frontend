import RentalCabPage from '@/components/services/RentalCabComponent'
import { createMetadata } from '@/lib/url';
import { cookies } from 'next/headers';

function cleanPrice(rawPrice: string): string {
  const number = rawPrice.replace(/[^\d]/g, '');
  return `${number}`;
}

const formatCitiesFromSlug = (slug: string) => {

  const cleanedSlug = slug.split('-rental')[0];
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
  const { slug } = await params;
  const cleanedSlug = slug[0].replace('-rental', '');
  const path = `/local-car-rental/${cleanedSlug}`;
  const { fromCity, toCity } = formatCitiesFromSlug(slug[0]);


  const cookieStore = await cookies();
  let price = cookieStore.get('price')?.value ?? '₹2667';
  price = cleanPrice(price);

  return createMetadata({
    title: `${fromCity} to ${toCity} Car Rental with Driver @${price}`,
    description: `Book ${fromCity} to ${toCity} Car Rental with Driver at best deal, Call @9088485930`,
    keywords: [`${fromCity.toLowerCase()} to ${toCity.toLowerCase()} car rental`, ` rent a car from ${fromCity.toLowerCase()} to ${toCity.toLowerCase()}`, ` ${fromCity.toLowerCase()} to ${toCity.toLowerCase()} car with driver`, ` rental car from ${fromCity.toLowerCase()} to ${toCity.toLowerCase()}`],
    robots: {
      index: false,
      follow: false,
    },
    path,
  });
}

const RentalCabBooking = () => {
  return (
    <>
      <RentalCabPage />
    </>
  )
}

export default RentalCabBooking

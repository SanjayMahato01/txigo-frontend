import TaxiServiceCabPage from '@/components/services/NewTaxiService'
import { createMetadata } from '@/lib/url';


const formatCitiesFromSlug = (slug: string) => {
  
  const cleanedSlug = slug.split('-taxi-service')[0];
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
  const path = `/taxi-service/${slug}`;
  const { fromCity, toCity } = formatCitiesFromSlug(slug[0]);

  return createMetadata({
    title: `${fromCity} to ${toCity} Taxi Service  at Best Discounted Rates`,
    description: `Book ${fromCity} to ${toCity} intercity cab service at best discounted rates, Call @9088485930`,
    keywords: [`${fromCity.toLowerCase()} to ${toCity.toLowerCase()} taxi service`, ` ${fromCity.toLowerCase()} to ${toCity.toLocaleLowerCase()} cabs`, ` ${fromCity.toLowerCase()} to ${toCity.toLocaleLowerCase()}  car rental options`, `${fromCity.toLowerCase()} to ${toCity.toLowerCase()} taxi packages`, ` taxi fare from ${fromCity.toLowerCase()} to ${toCity.toLowerCase()}` ],
    robots: {
      index: true,
      follow: true,
    },
    path,
  });
}

const TaxiServices = () => {
  return (
    <>
      <TaxiServiceCabPage />
    </>
  )
}

export default TaxiServices

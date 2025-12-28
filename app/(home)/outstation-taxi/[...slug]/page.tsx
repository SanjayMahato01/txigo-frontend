

import OutstationCabPage from "@/components/services/outststionCabComponent";
import { createMetadata } from "@/lib/url";

const formatCitiesFromSlug = (slug: string) => {

  const cleanedSlug = slug.split('-one-way-taxi')[0];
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
  const cleanedSlug = slug[0].replace('-outstation-taxi', '');
  const path = `/outstation-taxi/${cleanedSlug}`;
  const { fromCity, toCity } = formatCitiesFromSlug(slug[0]);

  return createMetadata({
    title: `Book Intercity Cab from ${fromCity} to ${toCity}  @7 km`,
    description: `Book ${fromCity} to ${toCity} Intercity cab service at best deal, Call @9088485930`,
    keywords: [`${fromCity.toLowerCase()} to ${toCity.toLowerCase()} intercity taxi`, ` ${fromCity.toLowerCase()} to ${toCity.toLowerCase()} book intercity taxi`, ` ${fromCity.toLowerCase()} to ${toCity.toLocaleLowerCase()} outstation taxi service`, ` ${fromCity.toLowerCase()} to ${toCity.toLowerCase()} outstation cab`, ` ${fromCity.toLowerCase()} to ${toCity.toLowerCase()} outstation cab`, ` ${fromCity.toLowerCase()} to ${toCity.toLowerCase()} outstation car rental`, ` ${fromCity.toLowerCase()} to ${toCity.toLowerCase()} outstation car`],
    robots: {
      index: true,
      follow: true,
    },
    path,
  });
}


const OutstationTaxi = () => {
  return (
    <>
      <OutstationCabPage />
    </>
  )
}

export default OutstationTaxi

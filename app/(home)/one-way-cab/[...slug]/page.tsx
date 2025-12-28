
import OneWayCabBookingPage from "@/components/services/oneWayCabComponent";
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

  const path = `/one-way-cab/${slug}`;
  const { fromCity, toCity } = formatCitiesFromSlug(slug[0]);

  return createMetadata({
    title: `${fromCity} to ${toCity} One Way Taxi @7/km`,
    description: `Book ${fromCity} to ${toCity} One Way Taxi at best deal, Call @9088485930`,
    keywords: [`${fromCity.toLowerCase()} to ${toCity.toLowerCase()} one way taxi`, ` ${fromCity.toLowerCase()} to ${toCity.toLocaleLowerCase()} one way cab`, ` ${fromCity.toLowerCase()} to ${toCity.toLocaleLowerCase()} one way `],
    robots: {
      index: true,
      follow: true,
    },
    path,
  });
}

const OneWayCabPage = () => {
  return (
    <>
      <OneWayCabBookingPage />
    </>
  )
}

export default OneWayCabPage

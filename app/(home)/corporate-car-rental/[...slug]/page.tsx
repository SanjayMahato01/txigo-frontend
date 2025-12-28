import CorporateCarRentalComponent from "@/components/services/CorporateCarRentalComponent";
import { createMetadata } from "@/lib/url";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const { slug } = await params
  let city = slug[0]
  city = city.charAt(0).toUpperCase() + city.slice(1);
  const path = `/corporate-car-rental/${slug}`;
 
  return createMetadata({
    title: `TXIGO's Corporate Car Rental Services in ${city} `,
    description: `Book TXIGO's Corporate Car Rental Services in ${city} at best deal, Call @9088485930`,
    keywords: [`corporate car rental services in ${city.toLowerCase()}`,` corporate collaboration in ${city.toLowerCase()}`, `  corporate taxi in ${city.toLowerCase()}`],
    robots: {
      index: true,
      follow: true,
    },
    path,
  });
}

const CorporateCarRental = () => {
  return (
    <>
      <CorporateCarRentalComponent />
    </>
  )
}

export default CorporateCarRental

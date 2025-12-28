// app/sitemap05.xml/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  const baseUrl = 'https://www.txigo.com';
  const today = new Date().toISOString().split('T')[0];

  // Fetch cities for oneWayCabs
  const citiesResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/oneWayCabs/get-city`);
  const citiesJson = await citiesResponse.json();
  const cities = citiesJson.data;

  const dynamicXml = cities.map((city: any) => {
    const title = city.city?.title || '';
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+$/, '') // Remove trailing hyphens
      .replace(/-one-way-taxi$/, '') // Remove existing suffix if present
     

    return `
  <url>
    <loc>${baseUrl}/outstation-taxi/${slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.80</priority>
  </url>`;
  }).join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${dynamicXml}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
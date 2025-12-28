// app/sitemap01.xml/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  const baseUrl = 'https://www.txigo.com';
  const today = new Date().toISOString().split('T')[0];

  const staticPaths = [
    { path: '', priority: '1.0' },
    { path: '/about', priority: '0.60' },
    { path: '/contact-us', priority: '0.60' },
    { path: '/terms-and-conditions', priority: '0.60' },
    { path: '/blog', priority: '0.90' },
    { path: '/one-way-cab', priority: '0.90' },
    { path: '/outstation-taxi', priority: '0.90' },
    { path: '/outstation-cab', priority: '0.90' },
    { path: '/tempo-traveller', priority: '0.90' },
    { path: '/tempo-travellers', priority: '0.90' },
    { path: '/refunds', priority: '0.60' },
    { path: '/vendor', priority: '0.60' },
    { path: '/taxi-service', priority: '0.90' },
    { path: '/local-car-rental', priority: '0.90' },
    { path: '/airport-taxi', priority: '0.90' },
    { path: '/media-coverage', priority: '0.60' },
    { path: '/travel-agent', priority: '0.60' },
    { path: '/privacy-policy', priority: '0.60' },
    { path: '/driver-partner', priority: '0.60' },
    { path: '/my-rides', priority: '0.60' },
    { path: '/careers', priority: '0.60' },
  ];

  const staticXml = staticPaths.map(({ path, priority }) => `
  <url>
    <loc>${baseUrl}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`).join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticXml}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
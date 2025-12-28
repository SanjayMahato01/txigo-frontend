
import { NextResponse } from 'next/server';

const baseUrl = 'https://www.txigo.com';
const today = new Date().toISOString().split('T')[0];

// Define the cities directly, no need to export here
 const validCities = [
  'agra', 'ahmedabad', 'ahmednagar', 'ajmer', 'aligarh', 'allahabad', 'almora',
  'alwar', 'ambala', 'ambernath', 'amravati', 'amritsar', 'anand', 'anantapur',
  'anjuna', 'ankleshwar', 'asansol', 'aurangabad', 'baddi', 'badlapur',
  'bahadurgarh', 'bangalore', 'bareilly', 'bathinda', 'belgaum', 'berhampur',
  'bhagalpur', 'bharatpur', 'bharuch', 'bhavnagar', 'bhilai', 'bhilwara',
  'bhiwadi', 'bhiwandi', 'bhopal', 'bhubaneswar', 'bhuj', 'bijnor', 'bikaner',
  'bilaspur', 'bokaro', 'bulandshahr', 'burdwan', 'calangute', 'chandigarh',
  'chengannur', 'chennai', 'coimbatore', 'coorg', 'cuttack', 'darbhanga',
  'darjeeling', 'davangere', 'dehradun', 'delhi', 'deoghar', 'dhanbad',
  'dharamshala', 'dhule', 'dindigul', 'dombivli', 'durgapur', 'dwarka',
  'eluru', 'erode', 'faizabad', 'faridabad', 'firozabad', 'gandhidham',
  'gandhinagar', 'gangtok', 'ghaziabad', 'goa', 'gorakhpur', 'greater noida',
  'guntur', 'gurgaon', 'guwahati', 'gwalior', 'hanamkonda', 'hapur',
  'haridwar', 'hisar', 'hosur', 'howrah', 'hubli', 'hyderabad', 'imphal',
  'indore', 'jabalpur', 'jagdalpur', 'jaipur', 'jalandhar', 'jalgaon',
  'jammu', 'jamnagar', 'jamshedpur', 'jhansi', 'jind', 'jodhpur', 'jorhat',
  'junagadh', 'kadapa', 'kakinada', 'kalyan', 'kanpur', 'kanyakumari',
  'karnal', 'katra', 'khajuraho', 'khammam', 'kharagpur', 'kharar', 'kochi',
  'kohima', 'kolhapur', 'kolkata', 'kollam', 'korba', 'kota', 'kozhikode',
  'kurnool', 'kurukshetra', 'lakhimpur', 'lonavala', 'lucknow', 'ludhiana',
  'madgaon', 'madurai', 'malda', 'manali', 'mangalore', 'manmad', 'mapusa',
  'mathura', 'mcleodganj', 'meerut', 'mehsana', 'mettupalayam', 'mohali',
  'moradabad', 'morbi', 'mumbai', 'munnar', 'mussoorie', 'muzaffarnagar',
  'muzaffarpur', 'mysore', 'nadiad', 'nagercoil', 'nagpur', 'nanded',
  'nashik', 'navsari', 'nellore', 'nizamabad', 'noida', 'ongole', 'ooty',
  'palakkad', 'palani', 'palanpur', 'panchkula', 'panipat', 'panjim',
  'panvel', 'pathankot', 'patiala', 'patna', 'pimpri chinchwad', 'pollachi',
  'pondicherry', 'pune', 'puri', 'pushkar', 'raipur', 'rajahmundry',
  'rajkot', 'rameshwaram', 'rampur', 'ranchi', 'ratnagiri', 'rewa',
  'rewari', 'rishikesh', 'rohtak', 'rourkela', 'rudrapur', 'sagar',
  'saharanpur', 'salem', 'sangli', 'satna', 'secunderabad', 'shillong',
  'shimla', 'shimoga', 'shirdi', 'sikar', 'siliguri', 'sirsa', 'solan',
  'solapur', 'somnath', 'sonipat', 'sri ganganagar', 'surat', 'thane',
  'thrissur', 'tirunelveli', 'tirupati', 'trichy', 'trivandrum',
  'udaipur', 'udupi', 'ujjain', 'ulhasnagar', 'vadodara', 'valsad',
  'vapi', 'varanasi', 'varkala', 'vasai', 'vellore', 'vijayawada',
  'villupuram', 'virar', 'visakhapatnam', 'vizianagaram', 'vrindavan',
  'warangal', 'wardha', 'wayanad', 'zirakpur'
];

// GET handler
export async function GET() {
  const dynamicXml = validCities.map((city) => {
    const slug = city
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens

    return `
  <url>
    <loc>${baseUrl}/vendor/${slug}</loc>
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

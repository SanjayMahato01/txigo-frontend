// app/api/geocode/route.ts
import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get('address');

  if (!address) {
    return NextResponse.json(
      { error: 'Address is required' },
      { status: 400 }
    );
  }

  try {
    const response = await axios.get('https://api.geoapify.com/v1/geocode/search', {
      params: {
        text: address,
        apiKey: process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY,
        format: 'json',
      },
    });

    if (response.data.results.length === 0) {
      return NextResponse.json(
        { error: 'Address not found' },
        { status: 404 }
      );
    }

    const { state, city } = response.data.results[0];
    return NextResponse.json({ state, city });
    
  } catch (error) {
    console.error('Geoapify error:', error);
    return NextResponse.json(
      { error: 'Geocoding failed' },
      { status: 500 }
    );
  }
}
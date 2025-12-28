import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies(); 
  const token =  cookieStore.get('driverToken')?.value;

  if (!token) {
    return NextResponse.json(
      { message: "No driver token found" }, 
      { status: 401 }
    );
  }

  try {
    const decoded = jwt.verify(
      token, 
      process.env.NEXT_PUBLIC_DRIVER_JWT_SECRET as string
    );

    return NextResponse.json(
      { driver: decoded }, 
      { status: 200 }
    );
    
  } catch (error) {
    console.log("Driver JWT Error:", error);
    return NextResponse.json(
      { message: "Invalid driver token" }, 
      { status: 401 }
    );
  }
}
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from 'next/headers'; 

export async function GET() {
  const cookieStore = await cookies(); 

  const token = cookieStore.get('vendor')?.value;

  if (!token) {
    return NextResponse.json({ message: "No token found" }, { status: 401 });
  }

  try {
    const decoded = jwt.verify(token, process.env.NEXT_PUBLIC_VENDOR_JWT_SECRET as string);
    return NextResponse.json({ user: decoded }, { status: 200 });
  } catch (error) {
    console.log("JWT Verification Error: ", error);
    return NextResponse.json({ message: "Invalid token" }, { status: 401 });
  }
}

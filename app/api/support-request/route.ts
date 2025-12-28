import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL!;
const SMTP_USER = process.env.SMTP_USER!;
const SMTP_PASS = process.env.SMTP_PASS!;

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

interface EmailRequestBody {
  vendorEmail: string;
  vendorName: string;
  message: string;
  image?: string; // Base64 encoded image string
  imageName?: string;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    
    // Convert FormData to a plain object
    const body: Partial<EmailRequestBody> = {};
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        if (value.size > 0) {
          body.image = Buffer.from(await value.arrayBuffer()).toString('base64');
          body.imageName = value.name;
        }
      } else {
        body[key as keyof EmailRequestBody] = value as string;
      }
    }

    // Validate required fields
    const { vendorEmail, vendorName, message } = body;
    if (!vendorEmail || !vendorName || !message) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    const ticketId = Math.floor(1000 + Math.random() * 9000);
    const attachments = [];

    // Add image attachment if exists
    if (body.image && body.imageName) {
      attachments.push({
        filename: body.imageName,
        content: body.image,
        encoding: 'base64'
      });
    }

    const mailOptions = {
      from: SMTP_USER,
      to: [vendorEmail, ADMIN_EMAIL].filter(Boolean).join(","),
      subject: `Support Ticket #${ticketId}`,
      html: `
        <h2>Support Request from ${vendorName}</h2>
        <p><strong>Ticket ID:</strong> ${ticketId}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
      attachments,
    };

    await transporter.sendMail(mailOptions);
    return NextResponse.json({ success: true, ticketId });
  } catch (err) {
    console.error("Error processing request:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
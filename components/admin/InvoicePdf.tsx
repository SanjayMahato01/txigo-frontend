import React, { useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button'; // Adjust import path as needed

interface InvoiceData {
  gstNo?: string;
  invoiceNo: string;
  brandName: string;
  date: string;
  tripFare: number;
  tax: number;
  totalPaid: number;
  customerName: string;
  number: string;
  email: string;
  pdfUrl?: string;
}

interface InvoicePdfProps {
  data: InvoiceData;
  logoPreview?: string;
  onPrint: () => void;
  onSave: () => void;
  onBack: () => void;
}

const InvoicePdf: React.FC<InvoicePdfProps> = ({
  data,
  logoPreview,
  onPrint,
  onSave,
  onBack,
}) => {
  const invoiceRef = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-4">
      <div
        ref={invoiceRef}
        className="invoice-container bg-white border border-black shadow-lg font-sans w-[794px] h-[1123px] mx-auto"
        style={{ boxSizing: "border-box" }}
      >
        {/* Header Section */}
        <div className="relative w-full h-40 "> {/* Container needs relative positioning and defined height */}
          {/* Background Image - Fixed dimensions */}
          <div className="absolute inset-0 overflow-hidden z-0">
            <Image
              src="/pdfHeading.png" // Ensure this path is correct
              alt="Header Background"
              layout="fill" // This makes it cover the container
              objectFit="cover" // This ensures proper scaling
              quality={100}
            // Optional: adjust opacity if needed
            />
          </div>

          {/* Content */}
          <div className="relative z-10 flex justify-between items-center h-full px-4">
            {/* Invoice Info */}
            <div className="text-center flex-1">
              <h1 className="text-5xl font-bold uppercase mb-2">INVOICE</h1>
              {data.gstNo && <p className="text-base font-medium">GSTIN: {data.gstNo}</p>}
              <p className="text-base">INVOICE NO: {data.invoiceNo}</p>
            </div>

            {/* Logo */}
            {logoPreview && (
              <div className=" p-2 rounded-lg shadow-md">
                <Image
                  src={logoPreview}
                  alt="Company Logo"
                  width={80}
                  height={80}
                  className="object-contain"
                />

              </div>
            )}
          </div>
        </div>

        {/* Cab Package Section */}
        <div className="relative mt-25 w-full px-6">
          {/* CAB PACKAGE */}
          <div className="absolute left-6 top-0 flex items-center flex-col space-y-1"> {/* added vertical gap */}
            <h2 className="text-4xl font-extrabold leading-none">CAB</h2>
            <h2 className="text-4xl font-extrabold leading-none">PACKAGE</h2>
          </div>

          {/* Invoice number */}
          <div className="absolute left-[220px] top-[40px] text-sm"> {/* pushed down for spacing */}
            <p className="font-bold">Invoice No:</p>
            <p>{data.invoiceNo}</p>
          </div>

          {/* Approval stamp */}
          <div className="absolute left-[450px] top-[55%] transform -translate-x-1/2 -translate-y-1/2"
            style={{ width: '500px', height: '500px' }}>
            <Image
              src="/approved-stamp.png"
              alt="Approved"
              width={1000}
              height={1000}
              className="object-contain w-full h-full"
              priority
            />
          </div>

          {/* Date */}
          <div className="absolute right-6 top-[40px] text-sm"> {/* matched Invoice top */}
            <p className="font-bold">Date:</p>
            <p>{new Date(data.date).toLocaleDateString()}</p>
          </div>
        </div>



        {/* Pricing Table */}
        <div className="mt-60 px-4">
          <div className="bg-black text-white flex justify-between px-6 py-3 font-bold text-lg">
            <span>TOTAL DUE</span>
            <span>TOTAL</span>
          </div>
          <div className="bg-gray-50 border-x border-b border-gray-300">
            <div className="flex justify-between px-6 py-3 border-b border-gray-300">
              <span>Trip Fare</span>
              <span>₹ {data.tripFare.toFixed(2)}</span>
            </div>
            <div className="flex justify-between px-6 py-3 border-b border-gray-300">
              <span>Tax</span>
              <span>₹ {data.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between px-6 py-3 bg-gray-100 font-bold">
              <span>TOTAL PAID</span>
              <span>₹ {data.totalPaid.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Passenger Details and Payment */}
        <div className="flex gap-6 mb-8 px-4">
          <div className="bg-gray-50 px-4 py-3 border border-gray-300 rounded-lg w-1/2">
            <p className="font-bold text-lg mb-2">PASSENGER DETAILS</p>
            <p className="mb-1">{data.customerName}</p>
            <p className="mb-1">{data.number}</p>
            <p>{data.email}</p>
          </div>

          <div className="bg-yellow-400 px-4 py-3 rounded-lg w-1/2 flex flex-col justify-center items-center">
            <p className="font-bold text-xl mb-1">PAID</p>
            <p className="text-3xl font-extrabold">₹ {data.totalPaid.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-4 no-print justify-center mt-6">
        <Button onClick={onPrint} className="bg-blue-600 hover:bg-blue-700">
          Generate PDF
        </Button>
        <Button onClick={onSave} className="bg-green-600 hover:bg-green-700">
          Save Invoice
        </Button>
        <Button
          variant="outline"
          onClick={onBack}
          className="border-gray-300 hover:bg-gray-100"
        >
          Back to Edit
        </Button>
        {data.pdfUrl && (
          <a
            href={data.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
          >
            View Saved PDF
          </a>
        )}
      </div>
    </div>
  );
};

export default InvoicePdf;
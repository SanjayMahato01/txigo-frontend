"use client";

import { useState, useRef, ChangeEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import toast from "react-hot-toast";
import Image from "next/image";
import { useReactToPrint, UseReactToPrintOptions } from "react-to-print";

import html2canvas from 'html2canvas-pro';
import { jsPDF } from "jspdf";
import InvoiceManagement from "@/components/admin/InvoiceEditor";
import InvoicePdf from "@/components/admin/InvoicePdf";
import CorporateInvoiceManagement from "../../../../components/admin/CorporateInvoiceEditor";

interface InvoiceData {
  date: string;
  tripType: string;
  gstNo: string;
  invoiceNo: string;
  companyName: string;
  phoneNumber: string;
  companyEmail: string;
  tripFare: number;
  tax: number;
  totalPaid: number;
  brandName: string;
  companyAddress: string;
  pdfUrl?: string;
}

export default function CorporateInvoice() {
  const [data, setData] = useState<InvoiceData>({
    date: new Date().toISOString().slice(0, 10),
    tripType: "",
    gstNo: "",
    invoiceNo: `BB${Math.floor(1000 + Math.random() * 9000)}`,
    companyName: "",
    phoneNumber: "",
    companyEmail: "",
    tripFare: 0,
    tax: 0,
    totalPaid: 0,
    brandName: "BroomBoom Transportation Services Pvt. Ltd.",
    companyAddress: ""
  });

  const [showCustomTripType, setShowCustomTripType] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const [showInvoice, setShowInvoice] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData(prev => ({
      ...prev,
      [name]: name === "tripFare" || name === "tax" ? parseFloat(value) || 0 : value,
      totalPaid: (prev.tripFare || 0) + (prev.tax || 0)
    }));
  };

  const handleSelectChange = (value: string) => {
    if (value === "custom") {
      setShowCustomTripType(true);
      setData(prev => ({ ...prev, tripType: "" }));
    } else {
      setShowCustomTripType(false);
      setData(prev => ({ ...prev, tripType: value }));
    }
  };

  const handleCustomTripTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setData(prev => ({ ...prev, tripType: e.target.value }));
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    setShowInvoice(true);
  };

  const handleFinalSave = async () => {
    try {
      // 1. Generate the PDF as a Blob
      const pdfBlob = await generatePDFBlob();

      // 2. Create FormData and append the PDF
      const formData = new FormData();
      formData.append('pdf', pdfBlob, `${data.invoiceNo}.pdf`);
      formData.append('invoiceData', JSON.stringify(data));

      // 3. Send to backend
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/corporateInvoice`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to save invoice');

      const result = await response.json();
      toast.success("Invoice saved successfully!");
      setData(prev => ({ ...prev, pdfUrl: result.pdfUrl }));

    } catch (error: any) {
      toast.error(error.message || "Failed to save invoice");
    }
  };

   const generatePDFBlob = async (): Promise<Blob> => {
    if (!invoiceRef.current) throw new Error("Invoice ref not found");

    // Configure html2canvas with precise settings
    const canvas = await html2canvas(invoiceRef.current, {
      scale: 1.1, // Keep scale at 1
      useCORS: true,
      logging: false,
      allowTaint: true,
      backgroundColor: null, // Transparent background
      ignoreElements: (element) => {
        // Ignore elements that might cause rendering issues
        return element.classList?.contains('no-print');
      },
      onclone: (clonedDoc) => {
        // Force specific styles before rendering
        const invoiceContainer = clonedDoc.getElementById('invoice-container');
        if (invoiceContainer) {
          invoiceContainer.style.width = '794px';
          invoiceContainer.style.height = '1123px';
          invoiceContainer.style.overflow = 'hidden';
        }
      }
    });

    // Convert to PNG for better quality (JPEG can cause artifacts)
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true // Enable PDF compression
    });

    // Calculate dimensions to fit A4 exactly
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    // Add image to fill entire page
    pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pageHeight);

    // Return as Blob
    const pdfOutput = pdf.output('arraybuffer');
    return new Blob([pdfOutput], { type: 'application/pdf' });
  };

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    onAfterPrint: () => toast.success("PDF generated successfully!"),
  } as UseReactToPrintOptions);

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {!showInvoice ? (
        <Card className="mb-6">
          <CardContent className="space-y-4 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="invoiceNo">Invoice Number*</Label>
                <Input
                  name="invoiceNo"
                  value={data.invoiceNo}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  type="date"
                  name="date"
                  value={data.date}
                  onChange={handleChange}
                />
              </div>
              <div>
                <Label htmlFor="companyName">Company Name*</Label>
                <Input
                  name="companyName"
                  value={data.companyName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phoneNumber">Contact Number*</Label>
                <Input
                  name="phoneNumber"
                  value={data.phoneNumber}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="companyEmail">Company Email*</Label>
                <Input
                  name="companyEmail"
                  type="email"
                  value={data.companyEmail}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="companyAddress">Company Address*</Label>
                <Input
                  name="companyAddress"
                  value={data.companyAddress}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="brandName">Brand Name</Label>
                <Input
                  name="brandName"
                  value={data.brandName}
                  onChange={handleChange}
                />
              </div>
              <div>
                <Label htmlFor="gstNo">GST Number*</Label>
                <Input
                  name="gstNo"
                  value={data.gstNo}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="tripType">Trip Type*</Label>
                {showCustomTripType ? (
                  <Input
                    name="tripType"
                    value={data.tripType}
                    onChange={handleCustomTripTypeChange}
                    placeholder="Enter trip type"
                    required
                  />
                ) : (
                  <Select onValueChange={handleSelectChange} value={data.tripType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select trip type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="One Way">One Way</SelectItem>
                      <SelectItem value="Round Trip">Round Trip</SelectItem>
                      <SelectItem value="Hourly">Hourly</SelectItem>
                      <SelectItem value="custom">Custom Type</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div>
                <Label htmlFor="tripFare">Trip Fare (₹)</Label>
                <Input
                  type="number"
                  name="tripFare"
                  value={data.tripFare}
                  onChange={handleChange}
                />
              </div>
              <div>
                <Label htmlFor="tax">Tax (₹)</Label>
                <Input
                  type="number"
                  name="tax"
                  value={data.tax}
                  onChange={handleChange}
                />
              </div>
              <div>
                <Label htmlFor="logo">Company Logo</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                />
                {logoPreview && (
                  <div className="mt-2">
                    <Image
                      src={logoPreview}
                      alt="Logo Preview"
                      width={100}
                      height={100}
                      className="border rounded"
                    />
                  </div>
                )}
              </div>
            </div>
            <Button onClick={handleSubmit} className="mt-4">Generate Invoice</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="">
          <div
            ref={invoiceRef}
            className="invoice-container bg-white border border-black shadow-lg font-sans w-[794px] h-[1123px] mx-auto"
          >
            {/* Header Section */}
            <div className="relative w-full h-40">
              {/* Background Image */}
              <div className="absolute inset-0 overflow-hidden z-0">
                <Image
                  src="/pdfHeading.png"
                  alt="Header Background"
                  layout="fill"
                  objectFit="cover"
                  quality={100}
                />
              </div>

              {/* Content */}
              <div className="relative z-10 flex justify-between items-center h-full px-4">
                {/* Invoice Info */}
                <div className="text-center flex-1 mb-8">
                  <h1 className="text-4xl font-bold uppercase ">INVOICE</h1>
                  <div className="flex flex-col">
                    {data.gstNo && <p className="text-base font-medium">GSTIN: {data.gstNo}</p>}
                    <p className="text-base">INVOICE NO: {data.invoiceNo}</p>
                  </div>

                </div>

                {/* Logo */}
                {logoPreview && (
                  <div className="p-2 rounded-lg shadow-md">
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
              <div className="absolute left-6 top-0 flex items-center flex-col space-y-1">
                <h2 className="text-4xl font-extrabold leading-none">CAB</h2>
                <h2 className="text-4xl font-extrabold leading-none">PACKAGE</h2>
              </div>

              {/* Invoice number */}
              <div className="absolute left-[220px] top-[40px] text-sm">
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

              {/* Date - Updated format */}
              <div className="absolute right-6 top-[40px] text-sm">
                <p className="font-bold">Date:</p>
                <p>{new Date(data.date).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric'
                })}</p>
              </div>
            </div>

            {/* Pricing Table */}
            <div className="mt-60 px-4 relative">
              {/* Glass effect containers for both sides */}
              <div className="absolute left-0 top-0 w-2/3 h-full bg-white bg-opacity-20 backdrop-blur-sm rounded-l-lg z-0"></div>
              <div className="absolute right-0 top-0 w-1/3 h-full bg-white bg-opacity-20 backdrop-blur-sm rounded-r-lg z-0"></div>

              <div className="relative z-10">
                {/* Header - Changed TOTAL DUE to yellow */}
                <div className="bg-black flex justify-between items-stretch h-12">
                  <span className="text-yellow-400 flex items-center px-6 font-bold text-lg">
                    TOTAL DUE
                  </span>
                  <span className="bg-yellow-400 flex items-center px-6 font-bold text-lg text-black w-1/3 justify-center">
                    TOTAL
                  </span>
                </div>

                <div className="bg-gray-50 border-x border-b border-gray-300">
                  {/* Trip Fare row */}
                  <div className="flex justify-between px-6 py-3 border-b border-gray-300">
                    <span className="flex-1">Trip Fare</span>
                    <span className="flex-1 text-right">₹ {data.tripFare.toFixed(2)}</span>
                  </div>

                  {/* Tax row */}
                  <div className="flex justify-between px-6 py-3 border-b border-gray-300">
                    <span className="flex-1">Tax</span>
                    <span className="flex-1 text-right">₹ {data.tax.toFixed(2)}</span>
                  </div>

                  {/* TOTAL PAID - Adjusted spacing */}
                  <div className="flex justify-between px-6 py-10 mt-9">
                    <span className="flex-1">TOTAL PAID</span>
                    <span className="flex-1 text-right">₹ {data.totalPaid.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Company Details and Payment */}
            <div className="flex justify-between items-center mt-10 px-4">
              <div className="text-sm bg-gray-50 p-4">
                <p className="font-bold mb-1">COMPANY DETAILS</p>
                <p className="mb-1">{data.companyName}</p>
                <p className="mb-1">{data.phoneNumber}</p>
                <p className="mb-1">{data.companyEmail}</p>
                <p>{data.companyAddress}</p>
              </div>

              <div className="bg-yellow-400 w-80 px-4 py-2 rounded-lg text-center flex flex-row items-end justify-between">
                <p className="font-bold text-sm">PAID</p>
                <p className="text-xl font-bold">₹ {data.totalPaid.toFixed(2)}</p>
              </div>
            </div>

            {/* Footer Section - Full width with no gap */}
            <div className="relative w-full mt-auto">
              {/* Brand Name Section - Tight above Footer */}
              <div className="absolute top-10 left-50  w-[70%] mx-auto text-center pb-0 mb-0">
                <h2 className="text-2xl font-bold uppercase">{data.brandName}</h2>
              </div>

              {/* Footer Image - No gap */}
              <div className="w-full">
                <Image
                  src="/pdf-footer.png"
                  alt="Footer"
                  width={794}
                  height={100}
                  className="w-full object-cover"
                  layout="responsive"
                />
              </div>
            </div>
          </div>

          {/* Buttons - Updated onClick handlers */}
          <div className="flex gap-4 no-print justify-center mt-6">
            <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700">
              Generate PDF
            </Button>
            <Button onClick={handleFinalSave} className="bg-green-600 hover:bg-green-700">
              Save Invoice
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowInvoice(false)}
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
      )}

      <CorporateInvoiceManagement />
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import VendorLayout from "@/components/vendor/vendorLayout";
import withVendorAuth from "@/components/vendor/withVendorAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchLoggedInVendor } from "@/actions";
import toast from "react-hot-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

interface BankData {
  fullName: string;
  bankName: string;
  bankNumber: string;
  ifscCode: string;
  upiNumber: string;
  upiAddress: string;
}

function BankPage() {
  const [vendorId, setVendorId] = useState<string | null>(null);
  const [bankData, setBankData] = useState<BankData | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<BankData>({
    fullName: "",
    bankName: "",
    bankNumber: "",
    ifscCode: "",
    upiNumber: "",
    upiAddress: "",
  });

  // Fetch Vendor
  useEffect(() => {
    const getVendor = async () => {
      try {
        const data = await fetchLoggedInVendor();
        if (data?.vendor) {
          setVendorId(data.vendor._id);
        } else {
          console.warn("No vendor logged in");
        }
      } catch (error) {
        console.error("Error fetching vendor data:", error);
      }
    };

    getVendor();
  }, []);

  // Fetch Bank Data by vendorId
  useEffect(() => {
    const getBankData = async () => {
      if (!vendorId) return;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/bank/bank/${vendorId}`);
        const data = await res.json();

        if (data.success) {
          setBankData(data.data);
          setFormData(data.data);
        } else {
          console.log("No bank details found - will show empty form");
        }
      } catch (error) {
        console.error("Error fetching bank details:", error);
      } finally {
        setLoading(false);
      }
    };

    getBankData();
  }, [vendorId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      const baseUrl = `${process.env.NEXT_PUBLIC_baseURL}/api/bank/bank`;
      const url = bankData ? `${baseUrl}/${vendorId}` : `${baseUrl}`;
      const method = bankData ? "PUT" : "POST";

      const bodyData = {
        ...formData,
        vendorId, // ✅ ensure vendorId is included in the request body
      };

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bodyData),
      });

      const data = await res.json();

      if (data.success) {
        setBankData(data.data);
        toast.success(
          bankData
            ? "Bank details updated successfully"
            : "Bank details added successfully",
          {
            style: {
              background: '#4BB543',
              color: '#fff',
            },
          }
        );
      } else {
        toast.error(data.message || "Failed to save bank details", {
          style: {
            background: '#FF3333',
            color: '#fff',
          },
        });
      }
    } catch (error) {
      console.error("Error saving bank details:", error);
      toast.error("Error saving bank details", {
        style: {
          background: '#FF3333',
          color: '#fff',
        },
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <VendorLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-800">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold text-white">
                  {bankData ? "Bank Account Details" : "Add Bank Account"}
                </CardTitle>
                <CardDescription className="text-blue-100">
                  {bankData ? "Update your payment information" : "Enter your payment information"}
                </CardDescription>
              </div>
              <div className="bg-white/20 p-2 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {loading ? (
              <div className="space-y-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-5 w-24 rounded-md" />
                    <Skeleton className="h-10 w-full rounded-md" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <Alert className="mb-6 bg-blue-50 border-blue-200">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertTitle className="text-blue-800">Important</AlertTitle>
                  <AlertDescription className="text-blue-700">
                    Please ensure all bank details are accurate for successful payments.
                  </AlertDescription>
                </Alert>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="fullName" className="text-gray-700 font-medium">
                        Account Holder Name *
                      </Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        className="py-3 px-4 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bankName" className="text-gray-700 font-medium">
                        Bank Name *
                      </Label>
                      <Input
                        id="bankName"
                        name="bankName"
                        value={formData.bankName}
                        onChange={handleInputChange}
                        placeholder="State Bank of India"
                        className="py-3 px-4 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="bankNumber" className="text-gray-700 font-medium">
                        Account Number *
                      </Label>
                      <Input
                        id="bankNumber"
                        name="bankNumber"
                        value={formData.bankNumber}
                        onChange={handleInputChange}
                        placeholder="1234567890"
                        className="py-3 px-4 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ifscCode" className="text-gray-700 font-medium">
                        IFSC Code *
                      </Label>
                      <Input
                        id="ifscCode"
                        name="ifscCode"
                        value={formData.ifscCode}
                        onChange={handleInputChange}
                        placeholder="SBIN0001234"
                        className="py-3 px-4 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="upiNumber" className="text-gray-700 font-medium">
                        UPI Number
                      </Label>
                      <Input
                        id="upiNumber"
                        name="upiNumber"
                        value={formData.upiNumber}
                        onChange={handleInputChange}
                        placeholder="9876543210"
                        className="py-3 px-4 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="upiAddress" className="text-gray-700 font-medium">
                        UPI Address
                      </Label>
                      <Input
                        id="upiAddress"
                        name="upiAddress"
                        value={formData.upiAddress}
                        onChange={handleInputChange}
                        placeholder="john.doe@upi"
                        className="py-3 px-4 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <Button
                      onClick={handleSubmit}
                      disabled={loading ||
                        !formData.fullName ||
                        !formData.bankName ||
                        !formData.bankNumber ||
                        !formData.ifscCode
                      }
                      className="w-full md:w-auto px-8 py-3 text-lg font-medium bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all"
                    >
                      {loading ? (
                        <span className="flex items-center">
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </span>
                      ) : bankData ? "Update Bank Details" : "Save Bank Details"}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  );
}

export default withVendorAuth(BankPage);
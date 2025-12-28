"use client"

import { fetchLoggedInVendor } from "@/actions";
import VendorLayout from "@/components/vendor/vendorLayout"
import withVendorAuth from "@/components/vendor/withVendorAuth"
import { useEffect } from "react";
import toast from "react-hot-toast";
import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format, isAfter } from "date-fns";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";

type PlanDetails = {
  _id: string;
  name: string;
  category: string;
  validity: string;
  price: string;
  originalPrice?: string;
  fleets: string;
  services: string;
  commission: string;
  support: string;
  incentives?: string;
  popular?: boolean;
  cardBorder?: string;
};

function MyPlan() {
  const [loading, setLoading] = useState(true);
  const [vendor, setVendor] = useState<any>(null);
  const [planDetails, setPlanDetails] = useState<PlanDetails | null>(null);
  const [expiryDate, setExpiryDate] = useState<string | undefined>();
  const [isExpired, setIsExpired] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        const response = await fetchLoggedInVendor();

        if (response && response.vendor) {
          const vendorData = response.vendor;

          // ✅ Redirect if planId is missing
          if (!vendorData.plan?.planId) {
            return router.push(`/vendor/pricing-fleet?id=${vendorData._id}`);
          }

          setVendor(vendorData);
          setExpiryDate(vendorData.plan.expiresAt);

          // ✅ Check if plan is expired
          if (vendorData.plan.expiresAt) {
            const expired = isAfter(new Date(), new Date(vendorData.plan.expiresAt));
            setIsExpired(expired);
          }

          // ✅ Fetch plan details
          const planRes = await fetch(
            `${process.env.NEXT_PUBLIC_baseURL}/api/vendorPricing/getOnePlan/${vendorData.plan.planId._id}`
          );
          if (planRes.ok) {
            const planData = await planRes.json();
            setPlanDetails(planData.data);
          } else {
            toast.error("Failed to load plan details");
          }
        } else {
          toast.error("Failed to load vendor data");
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        toast.error(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchVendorData();
  }, [router]);

  if (loading) {
    return (
      <VendorLayout>
        <div>Loading...</div>
      </VendorLayout>
    );
  }

  return (
    <VendorLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Plan Details</h1>

        {planDetails && (
          <div className="space-y-6">
            <Card className={`max-w-2xl ${planDetails.cardBorder}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl">{planDetails.name} Plan</CardTitle>
                    <CardDescription className="mt-2">
                      {planDetails.category} • {planDetails.validity}
                    </CardDescription>
                  </div>
                  {planDetails.popular && (
                    <Badge variant="secondary">Popular</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-3xl font-bold">{planDetails.price}</span>
                    {planDetails.originalPrice && (
                      <span className="text-sm line-through text-gray-500">
                        {planDetails.originalPrice}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold">Fleets Included</h3>
                      <p>{planDetails.fleets}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold">Services</h3>
                      <p>{planDetails.services}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold">Commission</h3>
                      <p>{planDetails.commission}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold">Support</h3>
                      <p>{planDetails.support}</p>
                    </div>
                  </div>

                  {planDetails.incentives && (
                    <div>
                      <h3 className="font-semibold">Incentives</h3>
                      <p>{planDetails.incentives}</p>
                    </div>
                  )}

                  <div className="pt-4 border-t">
                    <h3 className="font-semibold">Plan Expiry</h3>
                    <p className={isExpired ? "text-red-500 font-medium" : ""}>
                      {expiryDate ? format(new Date(expiryDate), 'MMMM d, yyyy') : 'N/A'}
                      {isExpired && " (Expired)"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              {isExpired && (
                <Button
                  asChild
                  className="relative overflow-hidden group transition-all duration-300 shadow-lg hover:shadow-xl"
                  variant="default"
                >
                  <Link href={`/vendor/pricing-fleet?id=${vendor._id}`}>
                    <span className="relative z-10 flex items-center gap-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="animate-pulse"
                      >
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                      Recharge Now
                    </span>
                    <span className="absolute inset-0 bg-gradient-to-r from-primary to-primary/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-md"></span>
                  </Link>
                </Button>
              )}

              <Button
                asChild
                variant={isExpired ? "secondary" : "default"}
                className="relative overflow-hidden group transition-all duration-300 hover:shadow-md"
              >
                <Link href={`/vendor/pricing-fleet?id=${vendor._id}`}>
                  <span className="relative z-10 flex items-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m18 15-6-6-6 6" />
                    </svg>
                    {isExpired ? 'Explore Plans' : 'Upgrade Plan'}
                  </span>
                  <span className="absolute inset-0 bg-gradient-to-r from-secondary to-secondary/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-md"></span>
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </VendorLayout>
  );
}

export default withVendorAuth(MyPlan);
"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Vendor = {
  _id: string;
  email: string;
  fullName: string;
  referalCode: string;
  phone: string;
  BusinessName?: string;
};

type Referral = {
  _id: string;
  vendor: Vendor;
  newVendor: Vendor;
  createdAt: string;
};

const ReferralList = () => {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedReferral, setExpandedReferral] = useState<string | null>(null);

  useEffect(() => {
    const fetchReferrals = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/referral/getAll`);
        if (!response.ok) {
          throw new Error("Failed to fetch referrals");
        }
        const data = await response.json();
        setReferrals(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchReferrals();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedReferral(expandedReferral === id ? null : id);
  };

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Referral History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={`skeleton-${i}`} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Referral History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-red-500">{error}</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Referral History</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Activity</TableHead>
              <TableHead className="text-right">Date</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {referrals.length > 0 ? (
              referrals.map((referral) => [
                <TableRow key={`row-${referral._id}`}>
                  <TableCell>
                    <div className="font-medium">
                      {referral.vendor.fullName} invited{" "}
                      {referral.newVendor.fullName}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {new Date(referral.createdAt).toLocaleDateString()}
                    <br />
                    <span className="text-muted-foreground text-sm">
                      {new Date(referral.createdAt).toLocaleTimeString()}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleExpand(referral._id)}
                    >
                      {expandedReferral === referral._id ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </TableCell>
                </TableRow>,
                expandedReferral === referral._id && (
                  <TableRow key={`detail-${referral._id}`} className="bg-muted/50">
                    <TableCell colSpan={3}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
                        <div className="space-y-2">
                          <h4 className="font-semibold">Referrer Details</h4>
                          <p>
                            <span className="text-muted-foreground">Name:</span>{" "}
                            {referral.vendor.fullName}
                          </p>
                          <p>
                            <span className="text-muted-foreground">Email:</span>{" "}
                            {referral.vendor.email}
                          </p>
                          <p>
                            <span className="text-muted-foreground">Code:</span>{" "}
                            {referral.vendor.referalCode}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-semibold">Invited Vendor</h4>
                          <p>
                            <span className="text-muted-foreground">Name:</span>{" "}
                            {referral.newVendor.fullName}
                          </p>
                          <p>
                            <span className="text-muted-foreground">Email:</span>{" "}
                            {referral.newVendor.email}
                          </p>
                          {referral.newVendor.BusinessName && (
                            <p>
                              <span className="text-muted-foreground">Business:</span>{" "}
                              {referral.newVendor.BusinessName}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              ])
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-8">
                  No referrals found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default ReferralList;
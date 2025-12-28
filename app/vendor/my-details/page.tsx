"use client";

import withVendorAuth from "@/components/vendor/withVendorAuth";
import VendorLayout from "@/components/vendor/vendorLayout";
import { fetchLoggedInVendor } from "@/actions";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

interface VendorPlan {
  planId?: string;
  purchasedAt?: Date;
  expiresAt?: Date;
  isActive?: boolean;
}

interface VendorStatus {
  current: "pending" | "blocked" | "active";
  reason?: string;
}

interface Vendor {
  _id: string;
  username: string;
  email: string;
  phone: string;
  isVerified: boolean;
  fullName?: string;
  BusinessName?: string;
  BusinessAddress?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  tradeLicense?: string;
  gstNumber?: string;
  PanNumber?: string;
  AadharNumber?: string;
  plan?: VendorPlan;
  status: VendorStatus;
  createdAt: Date;
  updatedAt: Date;
}

function MyDetails() {
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);

  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        const response = await fetchLoggedInVendor();
        if (response && response.vendor) {
          setVendor(response.vendor);
        } else {
          setError('Failed to load vendor data');
        }
      } catch (err) {
        console.error('Error fetching vendor:', err);
        setError(err instanceof Error ? err.message : 'Failed to load vendor data');
      } finally {
        setLoading(false);
      }
    };

    fetchVendorData();
  }, []);

  if (loading) {
    return (
      <VendorLayout>
        <div className="space-y-4">
          <Skeleton className="h-8 w-[200px]" />
          <div className="grid gap-6 md:grid-cols-2">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-4 w-[100px]" />
                  <Skeleton className="h-3 w-[200px]" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </VendorLayout>
    );
  }

  if (error) {
    return (
      <VendorLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-destructive">{error}</p>
        </div>
      </VendorLayout>
    );
  }

  if (!vendor) {
    return (
      <VendorLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">No vendor data available</p>
        </div>
      </VendorLayout>
    );
  }

  const handleSendRequest = async () => {
    if (!message) return;

    const formData = new FormData();
    formData.append("message", message);
    formData.append("vendorEmail", vendor.email);
    formData.append("vendorName", vendor.username);
    if (image) {
      formData.append("image", image);
    }

    setIsSending(true);

    const res = await fetch("/api/support-request", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setIsSending(false);

    if (data.success) {
      setTicketId(data.ticketId);
      setMessage("");
      setImage(null);
    }
  };

  return (
    <VendorLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">My Details</h1>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Your account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Username</Label>
                <p>{vendor.username}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Email</Label>
                <p>{vendor.email}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Phone</Label>
                <p>{vendor.phone}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Verification Status</Label>
                <Badge variant={vendor.isVerified ? "default" : "secondary"}>
                  {vendor.isVerified ? "Verified" : "Pending Verification"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Your personal details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Full Name</Label>
                <p>{vendor.fullName || "-"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Aadhar Number</Label>
                <p>{vendor.AadharNumber || "-"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">PAN Number</Label>
                <p>{vendor.PanNumber || "-"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Business Information */}
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>Your business details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Business Name</Label>
                <p>{vendor.BusinessName || "-"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Trade License</Label>
                <p>{vendor.tradeLicense || "-"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">GST Number</Label>
                <p>{vendor.gstNumber || "-"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card>
            <CardHeader>
              <CardTitle>Address Information</CardTitle>
              <CardDescription>Your business address</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Business Address</Label>
                <p>{vendor.BusinessAddress || "-"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">City</Label>
                <p>{vendor.city || "-"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">State</Label>
                <p>{vendor.state || "-"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">PIN Code</Label>
                <p>{vendor.pinCode || "-"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Account Status */}
          <Card>
            <CardHeader>
              <CardTitle>Account Status</CardTitle>
              <CardDescription>Your account status and plan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Status</Label>
                <Badge
                  variant={
                    vendor.status.current === "active"
                      ? "default"
                      : vendor.status.current === "pending"
                        ? "secondary"
                        : "destructive"
                  }
                >
                  {vendor.status.current}
                </Badge>
                {vendor.status.reason && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Reason: {vendor.status.reason}
                  </p>
                )}
              </div>
              {vendor.plan && (
                <>
                  <div>
                    <Label className="text-muted-foreground">Plan Status</Label>
                    <Badge variant={vendor.plan.isActive ? "default" : "secondary"}>
                      {vendor.plan.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Plan Expires</Label>
                    <p>
                      {vendor.plan.expiresAt
                        ? new Date(vendor.plan.expiresAt).toLocaleDateString()
                        : "-"}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>


        </div>
      </div>

      {/* Raise a Support Request */}
      <div className="pt-4">
        <Button onClick={() => setOpen(true)}>Raise Request</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Raise a Request</DialogTitle>
          </DialogHeader>

          {ticketId ? (
            <div className="space-y-4">
              <p className="text-green-600">Request submitted successfully.</p>
              <p>Your Ticket ID: <strong>{ticketId}</strong></p>
            </div>
          ) : (
            <div className="space-y-4">
              <Textarea
                placeholder="Describe your issue or what you want to change..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />
              <Button onClick={handleSendRequest} disabled={isSending}>
                {isSending ? "Sending..." : "Submit Request"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

    </VendorLayout>
  );
}

export default withVendorAuth(MyDetails);
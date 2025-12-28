'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Pencil } from 'lucide-react';
import { EditVendorModal } from '@/components/vendor/editVendotModal';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from '@/components/ui/textarea';
type VendorPlan = {
  _id: string;
  category: string;
  name: string;
  price: string;
  originalPrice?: string;
  fleets: string;
  services: string;
  commission: string;
  support: string;
  validity: string;
  incentives?: string;
  buttonVariant: string;
  badgeColor: string;
  cardBorder: string;
  popular: boolean;
  featured: boolean;
};

type Vendor = {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  BusinessName: string;
  isVerified: boolean;
  username?: string;
  plan?: {
    isActive: boolean;
    planId: VendorPlan;
    purchasedAt: string;
    expiresAt: string;
  };
  AadharNumber?: string;
  BusinessAddress?: string;
  PanNumber?: string;
  city?: string;
  gstNumber?: string;
  pinCode?: string;
  state?: string;
  tradeLicense?: string;
  createdAt?: string;
  updatedAt?: string;
  status?: {
    current: string,
    reason?: string
  },
  walletBalance: String
};

export default function VendorDetails() {
  const params = useParams();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState({
    open: false,
    field: '',
  });
  const [plans, setPlans] = useState<VendorPlan[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [status, setStatus] = useState(vendor?.status?.current || "")
  const [reason, setReason] = useState(vendor?.status?.reason || "")


  // Function to handle status update (you may want to implement API call here)
  const onStatusChange = (statusObj: { current: string; reason?: string }) => {
    setVendor(prev => prev ? { ...prev, status: statusObj } : prev);
    // Optionally, add API call to persist status change
  };

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus)
    onStatusChange({
      current: newStatus,
      reason: ["pending", "blocked"].includes(newStatus) ? reason : undefined
    })
  }

  // useEffect to fetch plans
  useEffect(() => {
    const fetchPlans = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorPricing/getAll`)
      const data = await res.json();
      setPlans(data.data);
    };
    fetchPlans();
  }, []);


  const handleChangePlan = async (planId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/update-plan`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          vendorId: params?.id,
          newPlanId: planId
        })
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Plan changed successfully!', {
          position: 'top-right',
          duration: 3000
        });
        setVendor(data.data);
        setShowDialog(false);
      } else {
        toast.error(data.message || 'Failed to change plan', {
          position: 'top-right',
          duration: 3000
        });
      }
    } catch (error) {
      toast.error('An error occurred while changing plan', {
        position: 'top-right',
        duration: 3000
      });
      console.error('Error changing plan:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleSave = async (id: string, field: string, value: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/update-one/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ [field]: value }),
      });

      if (!response.ok) {
        throw new Error('Failed to update vendor');
      }

      const result = await response.json();
      setVendor(prev => ({
        ...prev!,
        [field]: value,
        updatedAt: result.data.updatedAt
      }));
      return result;
    } catch (error) {
      console.error('Error updating vendor:', error);
      throw error;
    }
  };

  const renderEditableField = (label: string, field: string, value: string) => (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-medium">{value || '-'}</p>
      </div>
      <button
        onClick={() => setEditModal({ open: true, field })}
        className="text-muted-foreground hover:text-primary"
      >
        <Pencil className="h-4 w-4" />
      </button>
    </div>
  );

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/update-status/${params?.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status,
          reason: ["pending", "blocked"].includes(status) ? reason : ""
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status')
      }

      toast.success("status updated successfully")
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    const fetchVendor = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getOne/${params?.id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch vendor');
        }
        const data = await response.json();
        setVendor(data.data);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to load vendor');
      } finally {
        setLoading(false);
      }
    };

    fetchVendor();
  }, [params?.id]);

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  if (!vendor) {
    return <div className="flex justify-center items-center h-64">Vendor not found</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold">Vendor Details</h1>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={status || vendor.status?.current || ""}
              onValueChange={(value) => {
                setStatus(value);
                setReason(""); // Reset reason when status changes
              }}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="blocked">Blocked</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {["pending", "blocked"].includes(status) && (
            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Input
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason for status"
              />
            </div>
          )}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-4"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Updating...
            </>
          ) : (
            'Update Status'
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
              <div>
                {renderEditableField('Full Name', 'fullName', vendor.fullName)}
              </div>
              <div>
                {renderEditableField('Business Name', 'BusinessName', vendor.BusinessName)}
              </div>
              <div>
                {renderEditableField('Email', 'email', vendor.email)}
              </div>
              <div>
                {renderEditableField('Phone', 'phone', vendor.phone)}
              </div>
              <div>
                {renderEditableField('Password', 'password', vendor.password)}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Verified</p>
                <p className="font-medium">{vendor.isVerified ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p className=" font-bold">{vendor?.status?.current}</p>
              </div>
              {vendor?.status?.current !== "active" && <div>
                <p className="text-sm text-muted-foreground">Reason</p>
                <p className="font-bold">{vendor?.status?.reason}</p>
              </div>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Business Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
              <div>
                {renderEditableField('GST Number', 'gstNumber', vendor.gstNumber ?? '')}
              </div>
              <div>
                {renderEditableField('PAN Number', 'PanNumber', vendor.PanNumber ?? "")}
              </div>
              <div>
                {renderEditableField('Trade License', 'tradeLicense', vendor.tradeLicense ?? "")}
              </div>
              <div>
                {renderEditableField('Aadhar Number', 'AadharNumber', vendor.AadharNumber ?? '')}
              </div>
            </div>
            <div>
              {renderEditableField('Business Address', 'BusinessAddress', vendor.BusinessAddress ?? "")}
            </div>
            <div className="grid grid-cols-1 xs:grid-cols-3 gap-4">
              <div>
                {renderEditableField('City', 'city', vendor.city ?? "")}
              </div>
              <div>
                {renderEditableField('State', 'state', vendor.state ?? "")}
              </div>
              <div>
                {renderEditableField('Pin Code', 'pinCode', vendor.pinCode ?? "")}
              </div>
            </div>
          </CardContent>
        </Card>

        <EditVendorModal
          vendor={{
            ...vendor,
            username: vendor.username ?? '',
            BusinessAddress: vendor.BusinessAddress ?? '',
            city: vendor.city ?? '',
            state: vendor.state ?? '',
            pinCode: vendor.pinCode ?? '',
            PanNumber: vendor.PanNumber ?? '',
            AadharNumber: vendor.AadharNumber ?? '',
            tradeLicense: vendor.tradeLicense ?? '',
            gstNumber: vendor.gstNumber ?? ''
          }}
          field={editModal.field}
          open={editModal.open}
          onClose={() => setEditModal({ open: false, field: '' })}
          onSave={handleSave}
        />

        {/* wallet balance */}
        <Card className='lg:col-span-2'>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-500">Wallet Balance</CardTitle>
            <CardTitle className="text-3xl font-bold text-green-600">₹{vendor.walletBalance}</CardTitle>
          </CardHeader>
        </Card>


        {/* Plan Information */}
        <>
          {vendor.plan && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Plan Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Plan Status</p>
                    <p className="font-medium">
                      {vendor.plan.isActive ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Purchased On</p>
                    <p className="font-medium">
                      {new Date(vendor.plan.purchasedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Expires On</p>
                    <p className="font-medium">
                      {new Date(vendor.plan.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {vendor.plan.planId && (
                  <div className="mt-6 border-t pt-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                      <h3 className="text-lg font-semibold">Plan Details</h3>
                      <Button onClick={() => setShowDialog(true)}>Change Plan</Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      <div>
                        <p className="text-sm text-muted-foreground">Category</p>
                        <p className="font-medium capitalize">{vendor.plan.planId.category}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Name</p>
                        <p className="font-medium">{vendor.plan.planId.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Price</p>
                        <p className="font-medium">{vendor.plan.planId.price}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Fleets</p>
                        <p className="font-medium">{vendor.plan.planId.fleets}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Services</p>
                        <p className="font-medium">{vendor.plan.planId.services}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Commission</p>
                        <p className="font-medium">{vendor.plan.planId.commission}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Support</p>
                        <p className="font-medium">{vendor.plan.planId.support}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Validity</p>
                        <p className="font-medium">{vendor.plan.planId.validity}</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Dialog for Changing Plan */}
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogContent className="w-[95vw] max-w-md sm:max-w-xl lg:max-w-3xl h-[80vh] overflow-y-auto"> {/* Fixed height with scroll */}
              <DialogHeader>
                <DialogTitle className="text-lg sm:text-xl">Select a New Plan</DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {plans.map((plan) => (
                  <div
                    key={plan._id}
                    className={`relative flex flex-col rounded-lg p-4 transition-all 
            ${plan.popular ? "bg-blue-50 dark:bg-blue-900/20" : "bg-card"}
            ${loading ? "opacity-70" : ""}`}
                    style={{ height: "280px" }} /* Fixed card height */
                  >
                    {/* Category Badge */}
                    <span className={`mb-2 self-start rounded-full px-2 py-1 text-xs font-medium
            ${plan.category === "premium" ? "bg-purple-100 text-purple-800" :
                        plan.category === "basic" ? "bg-blue-100 text-blue-800" :
                          "bg-gray-100 text-gray-800"}`}>
                      {plan.category}
                    </span>

                    {/* Popular Tag */}
                    {plan.popular && (
                      <span className="absolute top-4 right-4 rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                        Popular
                      </span>
                    )}

                    {/* Plan Details */}
                    <div className="space-y-2">
                      <h4 className="text-base font-semibold">{plan.name}</h4>
                      <p className="text-sm"><span className="font-medium">Price:</span> ₹{plan.price}</p>
                      <p className="text-sm"><span className="font-medium">Validity:</span> {plan.validity}</p>
                      <p className="text-sm"><span className="font-medium">Fleets:</span> {plan.fleets}</p>
                    </div>

                    {/* Button - Pushed to bottom */}
                    <Button
                      className={`mt-auto w-full ${plan.popular
                        ? "bg-blue-600 hover:bg-blue-700"
                        : "bg-gray-900 hover:bg-gray-800"
                        }`}
                      onClick={() => handleChangePlan(plan._id)}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        'Choose Plan'
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </>
      </div>
    </div>
  );
}
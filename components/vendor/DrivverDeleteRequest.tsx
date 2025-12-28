"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface DriverDeleteRequestModalProps {
  driverId: string;
  vendorId: string;
  onSuccess?: () => void;
  children: React.ReactNode;
}

type DriverStatus = 'active' | 'pending_deletion' | 'archived';

export function DriverDeleteRequestModal({ 
  driverId, 
  vendorId, 
  onSuccess, 
  children 
}: DriverDeleteRequestModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");
  const [driverStatus, setDriverStatus] = useState<DriverStatus>('active');
  const router = useRouter();

  const checkExistingRequest = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_baseURL}/api/deleteDriverRequest/check?driverId=${driverId}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to check driver status');
      }

      const data = await response.json();
      
      if (data.driverStatus === 'archived') {
        setDriverStatus('archived');
        toast.error("This driver has already been deleted");
        return;
      }

      setDriverStatus(data.driverStatus);
    } catch (error) {
      console.error("Error checking driver status:", error);
      toast.error(error instanceof Error ? error.message : "Failed to check driver status");
    }
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error("Please provide a reason for deletion");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/deleteDriverRequest/create`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          driver: driverId,
          reason,
          vendor: vendorId
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Request submission failed");
      }

      toast.success("Delete request submitted successfully");
      setOpen(false);
      setReason("");
      setDriverStatus('pending_deletion');
      
      if (onSuccess) onSuccess();
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to submit delete request");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      checkExistingRequest();
    } else {
      // Reset states when closing dialog
      setReason("");
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request Driver Deletion</DialogTitle>
        </DialogHeader>
        
        {driverStatus === 'archived' ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This driver has already been deleted.
            </p>
            <div className="flex justify-end">
              <Button onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : driverStatus === 'pending_deletion' ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              A delete request for this driver is already pending approval.
            </p>
            <div className="flex justify-end">
              <Button onClick={() => setOpen(false)}>Close</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Reason for Deletion*
              </label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain why you want to delete this driver"
                rows={4}
                required
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={loading || !reason.trim()}
              >
                {loading ? "Submitting..." : "Submit Request"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
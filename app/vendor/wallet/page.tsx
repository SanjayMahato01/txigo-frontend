"use client";

import VendorLayout from "@/components/vendor/vendorLayout";
import withVendorAuth from "@/components/vendor/withVendorAuth";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Loader2, PlusCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { fetchLoggedInVendor } from "@/actions"; // already implemented
import { useRouter } from "next/navigation";

function Wallet() {
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [rechargeAmount, setRechargeAmount] = useState<string>("");
  const [isRechargeDialogOpen, setIsRechargeDialogOpen] = useState<boolean>(false);
  const router = useRouter();

  // ✅ Use vendor info directly
  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const vendorData = await fetchLoggedInVendor();
        
        if (vendorData && vendorData.vendor) {
          const wallet = Number(vendorData.vendor.walletBalance) || 0;
          setBalance(wallet);
        }
      } catch (err) {
        console.error("Error loading vendor wallet:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchWallet();
  }, []);

  const handleRecharge = () => {
    setLoading(true);
    setTimeout(() => {
      setBalance((prev) => prev + Number(rechargeAmount));
      setRechargeAmount("");
      setIsRechargeDialogOpen(false);
      setLoading(false);
    }, 800);
  };

  return (
    <VendorLayout>
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">Wallet Balance</CardTitle>
            <CardDescription>
              View your current balance and recharge when needed
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col items-center justify-center py-8">
                  <p className="text-sm text-muted-foreground mb-2">Current Balance</p>
                  <h2
                    className={`text-4xl font-bold ${balance < 0 ? "text-destructive" : "text-primary"}`}
                  >
                    ₹{balance.toFixed(2)}
                  </h2>
                  {balance < 0 && (
                    <p className="text-destructive text-sm mt-2">
                      Your balance is negative. Please recharge to continue using services.
                    </p>
                  )}
                </div>

                <div className="flex justify-center gap-4">
                  <Button
                    onClick={() => setIsRechargeDialogOpen(true)}
                    className="gap-2"
                    disabled={balance >= 0}
                  >
                    <PlusCircle className="h-4 w-4" />
                    Recharge Wallet
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => router.push("/vendor/payment-history")}
                  >
                    View Payment History
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recharge Dialog */}
        <Dialog open={isRechargeDialogOpen} onOpenChange={setIsRechargeDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Recharge Wallet</DialogTitle>
              <DialogDescription>
                Enter the amount you want to add to your wallet.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Input
                type="number"
                placeholder="Enter amount"
                value={rechargeAmount}
                onChange={(e) => setRechargeAmount(e.target.value)}
                min="1"
                step="0.01"
              />
            </div>
            <DialogFooter>
              <Button
                onClick={handleRecharge}
                disabled={!rechargeAmount || Number(rechargeAmount) <= 0}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Confirm Recharge"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </VendorLayout>
  );
}

export default withVendorAuth(Wallet);

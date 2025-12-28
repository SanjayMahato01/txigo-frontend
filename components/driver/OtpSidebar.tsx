"use client"
import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface OtpSidebarProps {
  phone: string;
  onClose: () => void;
  onVerificationSuccess: () => void;
}

const OtpSidebar = ({ phone, onClose, onVerificationSuccess }: OtpSidebarProps) => {
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);

  // Countdown for resend timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleVerify = async () => {
    if (!otp || otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    setIsLoading(true);

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/verify-otp`, {
        phone,
        otp,
      });

      if (res.data.success) {
        toast.success("OTP Verified Successfully!");
        onVerificationSuccess();
      } else {
        toast.error(res.data.message || "OTP verification failed");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/send-otp`, {
        phone,
      });

      if (res.data.success) {
        toast.success("OTP resent successfully!");
        setResendTimer(30); // restart timer
      } else {
        toast.error(res.data.message || "Failed to resend OTP");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Resend failed");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      
      {/* Sidebar */}
      <div className="absolute inset-y-0 right-0 w-full max-w-md bg-white shadow-xl transition-all duration-300 ease-in-out">
        <div className="relative h-full flex flex-col p-6">
          {/* Close button */}
          <button 
            onClick={onClose}
            className="absolute top-4 left-4 p-1 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>

          <h2 className="text-2xl font-bold text-center mt-2">Verify OTP</h2>
          <p className="text-sm text-center text-gray-500 mb-6">
            We've sent a 6-digit code to {phone}
          </p>

          {/* OTP boxes */}
          <div className="flex justify-between gap-2 mb-8">
            {Array(6)
              .fill('')
              .map((_, i) => (
                <Input
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  maxLength={1}
                  value={otp[i] || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (!/^[0-9]?$/.test(value)) return;

                    let updated = otp.split('');
                    updated[i] = value;
                    const newOtp = updated.join('').padEnd(6, '').slice(0, 6);
                    setOtp(newOtp);

                    if (value && i < 5) {
                      const next = document.getElementById(`otp-${i + 1}`) as HTMLInputElement;
                      next?.focus();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !otp[i] && i > 0) {
                      const prev = document.getElementById(`otp-${i - 1}`) as HTMLInputElement;
                      prev?.focus();
                    }
                  }}
                  className="w-12 h-12 text-center text-lg"
                />
              ))}
          </div>

          <Button onClick={handleVerify} disabled={isLoading} className="w-full mb-4">
            {isLoading ? "Verifying..." : "Verify OTP"}
          </Button>

          <div className="text-center text-sm text-gray-600">
            Didn't receive OTP?{" "}
            <button
              onClick={handleResend}
              disabled={resendTimer > 0 || isResending}
              className={`text-blue-600 font-medium ${resendTimer > 0 ? "cursor-not-allowed opacity-50" : ""}`}
            >
              {isResending
                ? "Resending..."
                : resendTimer > 0
                  ? `Resend in ${resendTimer}s`
                  : "Resend OTP"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OtpSidebar;
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";

const DriverVerifyOtp = () => {

  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [driverData, setDriverData] = useState<any>(null);
  const [resendTimer, setResendTimer] = useState(30);

  const router = useRouter();

  useEffect(() => {
    const storedData = localStorage.getItem("driverFormData");
    if (storedData) {
      setDriverData(JSON.parse(storedData));
    } else {
      toast.error("Driver data not found in local storage");
    }
  }, []);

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

    if (!driverData?.driverNumber) {
      toast.error("Phone number not found in stored data");
      return;
    }

    setIsLoading(true);

    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_baseURL}/api/driver/verify-otp`,
        {
          phone: driverData.driverNumber,
          otp,
          name: driverData.driverName,
          city: driverData.driverCity,
          email: driverData.email,
          verified: "pending"
        },
        {
          withCredentials: true // This is crucial for accepting cookies
        }
      );

      const { success, alreadyRegistered, driver } = res.data;

      if (success) {
        localStorage.setItem("driverFormData", JSON.stringify(driver));

        // The cookie is automatically stored by the browser
        // You don't need to manually handle it for HTTP-only cookies

        if (alreadyRegistered) {
          if (driver?.status === "active") {
            toast.success("You are already verified!");
            router.push("/driver/dashboard");
          } else if (driver?.status === "pending") {
            router.push("/driver/waiting");
          } else {
            toast.success("OTP Verified. Continue your registration.");
            router.push("/driver/referral-code");
          }
        } else {
          toast.success("OTP Verified and Driver Registered!");
          router.push("/driver/referral-code");
        }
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
    if (!driverData?.driverNumber) {
      toast.error("Phone number not found");
      return;
    }

    setIsResending(true);

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/send-otp`, {
        phone: driverData.driverNumber,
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
    <div className="relative w-full h-screen bg-cover bg-center" >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center px-4">
        <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-lg space-y-4">
          <h2 className="text-2xl font-bold text-center">Verify OTP</h2>
          <p className="text-sm text-center text-gray-500">
            Please enter the OTP sent to your phone number
          </p>

          {/* OTP boxes */}
          <div className="flex justify-between gap-2">
            {Array(6)
              .fill('')
              .map((_, i) => (
                <input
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
                  className="w-12 h-12 text-center text-lg border border-gray-300 rounded-md focus:outline-none focus:ring focus:border-blue-500"
                />
              ))}
          </div>

          <Button onClick={handleVerify} disabled={isLoading} className="w-full">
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

export default DriverVerifyOtp;

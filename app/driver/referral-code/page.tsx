'use client';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { useRouter } from 'next/navigation';

const ReferralCode = () => {
  const [referralCode, setReferralCode] = useState('');
  const router = useRouter();

  useEffect(() => {
    const driverFormData = JSON.parse(localStorage.getItem("driverFormData") || '{}');
    if (driverFormData?.referCode) {
      setReferralCode(driverFormData.referCode);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const value = e.target.value;
    if (!/^[a-zA-Z0-9]?$/.test(value)) return; // Allow only alphanumeric and max 1 char

    let updated = referralCode.split('');
    updated[index] = value;
    const newCode = updated.join('').padEnd(4, '').slice(0, 4); // Ensure max 4 length
    setReferralCode(newCode);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    const input = document.getElementById(`ref-${index}`) as HTMLInputElement;

    if (e.key === 'Backspace' && !referralCode[index] && index > 0) {
      const prev = document.getElementById(`ref-${index - 1}`) as HTMLInputElement;
      prev.focus();
    }

    if (e.key !== 'Backspace' && index < 3) {
      const next = document.getElementById(`ref-${index + 1}`) as HTMLInputElement;
      setTimeout(() => next?.focus(), 10);
    }
  };

  const handleSubmit = async () => {
    const driverFormData = JSON.parse(localStorage.getItem("driverFormData") || '{}');
    if (!driverFormData?.phone) {
      toast.error("Driver phone number not found");
      return;
    }

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/referral`, {
        phone: driverFormData.phone,
        referCode: referralCode
      });

      if (res.data.success) {
        toast.success("Referral code saved successfully!");
        router.push("/driver/documents");
      } else {
        toast.error(res.data.message || "Failed to save referral code");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Error saving referral code");
    }
  };

  const handleSkip = () => {
    router.push("/driver/documents");
  };

  return (
    <div
      className="flex items-center justify-center h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/driver.jpg')" }}
    >
      <div className="bg-white bg-opacity-90 p-6 rounded-xl shadow-xl w-full max-w-sm">
        <h2 className="text-xl font-semibold mb-4 text-center">Enter Referral Code</h2>
        <div className="flex justify-between mb-4">
          {Array(4)
            .fill('')
            .map((_, i) => (
              <input
                key={i}
                id={`ref-${i}`}
                type="text"
                maxLength={1}
                value={referralCode[i] || ''}
                onChange={(e) => handleChange(e, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                className="w-12 h-12 text-center border border-gray-300 rounded-md text-xl focus:outline-none focus:ring focus:border-blue-500"
              />
            ))}
        </div>
        <button
          onClick={handleSubmit}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 mb-2"
        >
          Submit
        </button>
        <button
          onClick={handleSkip}
          className="w-full bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300"
        >
          Skip
        </button>
      </div>
    </div>
  );
};

export default ReferralCode;
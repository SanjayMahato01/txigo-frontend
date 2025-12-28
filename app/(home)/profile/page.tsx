'use client';

import OrderHistory from '@/components/OrderHistory';
import { useEffect, useState } from 'react';

type UserDetails = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

export default function ProfilePage() {
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_baseURL}/api/user/getCurrentUser`,
          {
            method: 'GET',
            credentials: 'include', 
          }
        );

        if (!res.ok) {
          throw new Error('Failed to fetch user');
        }

        const data = await res.json();
        setUserDetails(data.user);
      } catch (error) {
        console.error('Error fetching current user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  if (loading) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  if (!userDetails) {
    return <p className="text-center mt-10 text-red-500">No user found</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="md:flex">
            <div className="md:flex-shrink-0 bg-gray-200 flex items-center justify-center p-8">
              <div className="h-32 w-32 rounded-full bg-indigo-100 flex items-center justify-center">
                <svg
                  className="h-20 w-20 text-indigo-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
            </div>
            <div className="p-8">
              <div className="uppercase tracking-wide text-sm text-indigo-500 font-semibold">
                Profile
              </div>
              <div className="mt-4">
                <div className="flex items-center mb-4">
                  <p className="block mt-1 text-lg leading-tight font-medium text-black">
                    {userDetails.name}
                  </p>
                </div>

                <div className="flex items-center mb-4">
                  <p className="mt-2 text-gray-500">{userDetails.email}</p>
                </div>

                <div className="flex items-center">
                  <p className="mt-2 text-gray-500">{userDetails.phone}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order History Section */}
        <OrderHistory userId={userDetails.id} />
      </div>
    </div>
  );
}

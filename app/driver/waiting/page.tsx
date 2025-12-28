'use client';
import React, { useEffect, useState } from 'react';
import { FaCarAlt, FaHeadset, FaCheckCircle, FaClock, FaTimesCircle, FaExclamationTriangle } from 'react-icons/fa';
import { useRouter } from 'next/navigation';

interface Driver {
  _id: string;
  phone: string;
  status: 'active' | 'block' | 'pending' | 'incomplete' | 'failed';
  verified: 'pending' | 'accepted' | 'rejected';
  verificationStage: 'pending' | 'submit' | 'completed';
  failerMessage?: string;
  failerSection?: string;
  // Add other fields from your schema as needed
}

const WaitingPage = () => {
  const router = useRouter();
  const [driver, setDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDriverStatus = async () => {
      try {
        // Get form data from localStorage
        const formData = localStorage.getItem('driverFormData');
        if (!formData) {
          throw new Error('No driver data found');
        }

        const { phone } = JSON.parse(formData);
        
        // Fetch driver by phone number
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getDriverByPhone/${phone}`);
        if (!response.ok) {
          throw new Error('Failed to fetch driver status');
        }

        const data = await response.json();
        setDriver(data.driver);
        
        // Redirect based on status
        if (data.driver.status === 'active') {
          router.push('/driver/dashboard');
        } else if (data.driver.status === 'incomplete') {
          router.push('/driver/documents');
        }
      } catch (err:any) {
        setError(err.message || 'Failed to load driver status');
      } finally {
        setLoading(false);
      }
    };

    fetchDriverStatus();
    
    // Check every 30 seconds for status updates
    const interval = setInterval(fetchDriverStatus, 30000);
    return () => clearInterval(interval);
  }, [router]);

  const handleContactSupport = () => {
    router.push('/support');
  };

  const handleUpdateDocuments = () => {
    router.push('/driver/documents');
  };

  const handleCompleteRegistration = () => {
    router.push('/driver/documents');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Loading your status...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-red-50 p-8 flex justify-center">
            <FaTimesCircle className="text-red-500 text-6xl" />
          </div>
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800 text-center mb-4">
              Error Loading Status
            </h1>
            <p className="text-gray-600 mb-6 text-center">{error}</p>
            <button
              onClick={handleContactSupport}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              <FaHeadset />
              Contact Support
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!driver) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-red-50 p-8 flex justify-center">
            <FaTimesCircle className="text-red-500 text-6xl" />
          </div>
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800 text-center mb-4">
              Driver Not Found
            </h1>
            <p className="text-gray-600 mb-6 text-center">
              We couldn't find your driver profile. Please complete your registration.
            </p>
            <button
              onClick={handleCompleteRegistration}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Complete Registration
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Handle different status cases
  if (driver.status === 'failed') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-red-50 p-8 flex justify-center">
            <FaTimesCircle className="text-red-500 text-6xl" />
          </div>
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800 text-center mb-4">
              Verification Failed
            </h1>
            
            {driver.failerMessage && (
              <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6 flex items-start gap-3 rounded-r-lg">
                <FaTimesCircle className="text-red-500 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm text-red-800 font-semibold">Failure Reason:</p>
                  <p className="text-sm text-red-800">{driver.failerMessage}</p>
                  {driver.failerSection && (
                    <p className="text-sm text-red-800 mt-1">
                      <span className="font-semibold">Section:</span> {driver.failerSection}
                    </p>
                  )}
                </div>
              </div>
            )}
            
            <p className="text-gray-600 mb-6 text-center">
              Your verification failed. Please update your documents and try again.
            </p>

            <div className="space-y-3">
              <button
                onClick={handleUpdateDocuments}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
              >
                Update Documents
              </button>

              <button
                onClick={handleContactSupport}
                className="w-full border-2 border-blue-500 text-blue-600 hover:bg-blue-50 font-medium py-3 px-4 rounded-lg transition-colors"
              >
                <FaHeadset />
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (driver.status === 'block') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-red-50 p-8 flex justify-center">
            <FaTimesCircle className="text-red-500 text-6xl" />
          </div>
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800 text-center mb-4">
              Account Blocked
            </h1>
            <p className="text-gray-600 mb-6 text-center">
              Your account has been blocked. Please contact support for more information.
            </p>
            <button
              onClick={handleContactSupport}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              <FaHeadset />
              Contact Support
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Default waiting page for pending status
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header with icon */}
        <div className="bg-blue-50 p-8 flex justify-center relative">
          <div className="relative">
            <FaCarAlt className="text-blue-500 text-6xl" />
            <FaClock className="absolute -bottom-2 -right-2 text-2xl text-amber-500 bg-white p-1 rounded-full shadow-md animate-pulse" />
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-4">
            {driver.verificationStage === 'submit' ? 'Documents Under Review' : 'Registration In Progress'}
          </h1>
          
          <p className="text-gray-600 mb-6 text-center">
            {driver.verificationStage === 'submit' 
              ? "We're verifying your submitted documents. This usually takes 24-48 hours. You'll receive a notification once approved."
              : "Please complete all required steps to finish your registration."}
          </p>

          {/* Info box */}
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6 flex items-start gap-3 rounded-r-lg">
            <FaCheckCircle className="text-amber-500 mt-1 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              <span className="font-semibold">What's next:</span> {driver.verificationStage === 'submit' 
                ? "Once approved, you can start accepting rides immediately!"
                : "Complete all registration steps to begin the verification process."}
            </p>
          </div>

          {/* Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleContactSupport}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              <FaHeadset />
              Contact Support
            </button>

            {driver.verificationStage !== 'submit' && (
              <button
                onClick={handleCompleteRegistration}
                className="w-full border-2 border-blue-500 text-blue-600 hover:bg-blue-50 font-medium py-3 px-4 rounded-lg transition-colors"
              >
                Complete Registration
              </button>
            )}
          </div>

          <p className="text-sm text-gray-500 mt-6 text-center">
            Need help? Our support team is available 24/7
          </p>
        </div>
      </div>
    </div>
  );
};

export default WaitingPage;
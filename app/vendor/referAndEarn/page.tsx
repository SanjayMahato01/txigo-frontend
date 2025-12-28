"use client"

import VendorLayout from '@/components/vendor/vendorLayout'
import withVendorAuth from '@/components/vendor/withVendorAuth'
import { useState, useEffect } from 'react'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import toast from 'react-hot-toast'
import { FaCopy, FaWhatsapp, FaFacebook, FaTwitter } from 'react-icons/fa'

interface VendorData {
  _id: string;
  referalCode?: string;
  coins?: string;
  email?: string;
}

const ReferAndEarn: React.FC = () => {
  const [referralLink, setReferralLink] = useState('')
  const [earnedCoins, setEarnedCoins] = useState(0)
  const [copied, setCopied] = useState(false)
  const [vendor, setVendor] = useState<VendorData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getLoggedInVendor`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch vendor data');
        }

        const data = await response.json();
        setVendor(data.vendor);
        
        if (data.vendor?.coins) {
          setEarnedCoins(parseInt(data.vendor.coins) || 0);
        }
        
        const referralCode = data.vendor?.referalCode || data.vendor?._id;
        const link = `${process.env.NEXT_PUBLIC_FRONTEND}/driver?ref=${referralCode}`;
        setReferralLink(link);
        
      } catch (error) {
        console.error('Error fetching vendor data:', error);
        toast.error('Failed to load referral data');
      } finally {
        setLoading(false);
      }
    };

    fetchVendorData();
  }, []);

  const handleCopy = () => {
    setCopied(true);
    toast.success('Link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnPlatform = (platform: string) => {
    if (!referralLink) return;
    
    let url = '';
    const message = `Join me on ${process.env.NEXT_PUBLIC_FRONTEND || 'our platform'}! Use my referral code: ${vendor?.referalCode} or link: ${referralLink}`;
    
    switch (platform) {
      case 'whatsapp':
        url = `https://wa.me/?text=${encodeURIComponent(message)}`;
        break;
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`;
        break;
      case 'twitter':
        url = `https://x.com/intent/tweet?text=${encodeURIComponent(message)}`;
        break;
      default:
        return;
    }
    
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <VendorLayout>
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 flex justify-center items-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-lg text-gray-600">Loading referral data...</p>
          </div>
        </div>
      </VendorLayout>
    );
  }

  if (!vendor) {
    return (
      <VendorLayout>
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 flex justify-center items-center">
          <div className="text-center">
            <p className="text-lg text-gray-600">Failed to load referral data. Please try again later.</p>
          </div>
        </div>
      </VendorLayout>
    );
  }

  return (
    <VendorLayout>
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Refer & Earn</h1>
            <p className="mt-2 text-lg text-gray-600">
              Invite friends and earn coins for each successful referral!
            </p>
          </div>

          {/* Coin Balance Card with Logo */}
          <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl shadow-lg p-6 mb-8 text-white relative overflow-hidden">
            {/* Company Logo Placeholder - Replace with your logo */}
            <div className="absolute right-6 top-1/2 transform -translate-y-1/2">
              <div className="bg-white bg-opacity-20 p-3 rounded-full backdrop-blur-sm">
                {/* Replace this div with your actual logo component or img tag */}
                <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center text-indigo-600 font-bold text-xl">
                  LOGO
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-medium">Your Earned Coins</h2>
                <p className="text-3xl font-bold mt-2">{earnedCoins.toLocaleString()} Coins</p>
                
                {/* Highlighted Referral Code */}
                {vendor.referalCode && (
                  <div className="mt-4">
                    <h3 className="text-sm font-medium opacity-80">Your Referral Code:</h3>
                    <div className="mt-1 bg-white bg-opacity-20 px-4 py-2 rounded-lg inline-block">
                      <span className="font-mono font-bold text-primary text-xl tracking-wider">
                        {vendor.referalCode}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Referral Section */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Your Referral Link
              </h2>
              <div className="flex items-center">
                <input
                  type="text"
                  value={referralLink}
                  readOnly
                  className="flex-grow px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <CopyToClipboard text={referralLink} onCopy={handleCopy}>
                  <button 
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-r-lg flex items-center"
                    disabled={!referralLink}
                  >
                    <FaCopy className="mr-2" />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </CopyToClipboard>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                How It Works
              </h2>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="text-indigo-600 font-bold">1</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-gray-700">
                      Share your referral link or code with friends
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="text-indigo-600 font-bold">2</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-gray-700">
                      They sign up using your link or enter your code during registration
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="text-indigo-600 font-bold">3</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-gray-700">
                      You earn 100 coins when they complete their first order
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Share Buttons */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Share Via
              </h2>
              <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
                <button
                  onClick={() => shareOnPlatform('whatsapp')}
                  disabled={!referralLink}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg flex items-center justify-center disabled:opacity-50"
                >
                  <FaWhatsapp className="mr-2 text-xl" />
                  WhatsApp
                </button>
                <button
                  onClick={() => shareOnPlatform('facebook')}
                  disabled={!referralLink}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg flex items-center justify-center disabled:opacity-50"
                >
                  <FaFacebook className="mr-2 text-xl" />
                  Facebook
                </button>
                <button
                  onClick={() => shareOnPlatform('twitter')}
                  disabled={!referralLink}
                  className="flex-1 bg-blue-400 hover:bg-blue-500 text-white py-3 px-4 rounded-lg flex items-center justify-center disabled:opacity-50"
                >
                  <FaTwitter className="mr-2 text-xl" />
                  Twitter
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </VendorLayout>
  )
}

export default withVendorAuth(ReferAndEarn)
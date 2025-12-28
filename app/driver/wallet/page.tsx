'use client'

import { useEffect, useState } from 'react'
import { withDriverAuth } from '@/components/driver/DriverAuthWrapper'
import Layout from '@/components/driver/DriverLayout'
import toast from 'react-hot-toast'

interface DriverData {
    walletBalance: string
    plan?: string | null
}

interface Plan {
    name: string
    price: number
    commission: string
    features: string[]
    validity: string
}

const WalletLayout = () => {
    const [driver, setDriver] = useState<DriverData | null>(null)
    const [loading, setLoading] = useState(true)
    
    useEffect(() => {
        const fetchDriver = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getCurrentDriver`, {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                })
        
                const data = await res.json()
                setDriver(data.driver)
            } catch (err) {
                console.error('Failed to fetch driver', err)
            } finally {
                setLoading(false)
            }
        }

        fetchDriver()
    }, [])


    return (
        <Layout activePath="/driver/wallet">
            <div className="h-full bg-gray-100 p-6">
                <div className="max-w-xl mx-auto bg-white shadow-md rounded-2xl p-6">
                    {loading ? (
                        <p className="text-gray-500 text-center">Loading...</p>
                    ) : driver ? (
                        <div className="space-y-6">
                            <div className="flex flex-col items-center justify-center space-y-2 p-6 border-2 border-gray-200 rounded-xl">
                                <p className="text-lg text-gray-600">Wallet Balance</p>
                                <p className="text-4xl font-bold">₹{driver.walletBalance}</p>
                                {driver.plan && (
                                    <p className="text-sm text-green-600 mt-2">
                                        Active Plan: {driver.plan}
                                    </p>
                                )}
                            </div>

                            <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3 px-4 rounded-lg border border-gray-300 transition">
                                Update Bank Details
                            </button>

                            <button
                             
                                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-4 rounded-lg shadow-md transition"
                            >
                                Choose Your Plan
                            </button>
                        </div>
                    ) : (
                        <p className="text-red-500 text-center">Failed to load driver data.</p>
                    )}
                </div>
            </div>

        
        </Layout>
    )
}

interface PlanModalProps {
    isOpen: boolean
    onClose: () => void
    onSelectPlan: (plan: Plan) => void
}

const PlanModal = ({ isOpen, onClose, onSelectPlan }: PlanModalProps) => {
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)

    const plans: Plan[] = [
        {
            name: "Regular",
            price: 750,
            commission: "10% commission on all rides",
            features: ["Airport/Station Rides", "Local Rentals"],
            validity: "Lifetime"
        },
        {
            name: "Prime",
            price: 1500,
            commission: "10% commission on all rides",
            features: ["Airport/Station Rides", "Local Rentals", "Outstation Rides"],
            validity: "Lifetime"
        },
        {
            name: "Prime Plus",
            price: 2000,
            commission: "0% commission up to ₹1 Lakh",
            features: ["Airport/Station Rides", "Local Rentals", "Outstation Rides"],
            validity: "Lifetime"
        }
    ]
    return (
   <div className={`fixed inset-0 z-50 ${isOpen ? 'block' : 'hidden'}`}>
  {/* Overlay */}
  <div
    className="absolute inset-0 bg-black/50 backdrop-blur-sm"
    onClick={onClose}
  />

  {/* Modal Container */}
  <div className={`
    absolute 
    inset-x-0 bottom-0 
    md:inset-0 md:flex md:items-center md:justify-center
    transition-transform duration-300 ease-in-out
    ${isOpen ? 'translate-y-0 md:opacity-100' : 'translate-y-full md:opacity-0'}
  `}>
    {/* Modal Content */}
    <div className="bg-[#cfe5e8] rounded-t-2xl md:rounded-2xl shadow-xl w-full md:w-[48rem] max-h-[90vh] overflow-y-auto p-4 md:p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 md:mb-8">
        <h2 className="text-xl md:text-3xl font-bold text-gray-800">Choose Your Plan</h2>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 p-1 transition"
          aria-label="Close"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-7 md:w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Plans - Single column on mobile, 3 columns on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-4">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className="border-2 border-gray-200 rounded-xl p-5 flex flex-col hover:shadow-lg transition hover:border-indigo-300"
          >
            <div className="flex-1">
              {/* Plan Header with accent color */}
              <div className={`text-center mb-3 p-2 rounded-t-lg ${
                plan.name === 'Premium' ? 'bg-purple-100' : 
                plan.name === 'Standard' ? 'bg-blue-100' : 
                'bg-green-100'
              }`}>
                <h3 className="font-bold text-xl md:text-2xl text-gray-800">{plan.name}</h3>
              </div>
              
              <p className="text-3xl md:text-4xl font-bold text-center my-3 text-indigo-600">₹{plan.price}</p>
              <p className="text-sm md:text-lg text-gray-500 text-center mb-4">{plan.commission}</p>

              <ul className="text-sm md:text-base text-gray-600 space-y-2 mb-6">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start">
                    <span className="mr-2 text-green-500 mt-0.5">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="text-center">
              <button
                onClick={() => {
                  onSelectPlan(plan);
                  onClose();
                }}
                className={`w-full py-2 md:py-3 px-4 text-white text-sm md:text-lg font-semibold rounded-lg transition
                  ${plan.name === 'Premium' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700' : 
                    plan.name === 'Standard' ? 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600' : 
                    'bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600'}
                  shadow-md hover:shadow-lg`}
              >
                Buy Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Tax Disclaimer */}
      <p className="text-xs text-gray-500 text-center mt-2">
        *Please note: Taxes and payment gateway charges are applicable and subject to change.
      </p>
    </div>
  </div>
</div>

    )
}

export default withDriverAuth(WalletLayout)
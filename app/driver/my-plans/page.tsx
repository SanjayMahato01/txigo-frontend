"use client"

import { withDriverAuth } from "@/components/driver/DriverAuthWrapper"
import Layout from "@/components/driver/DriverLayout"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp } from "lucide-react"
import { useState, useEffect } from "react"
import axios from "axios"
import toast from "react-hot-toast"

type PlanColor = 'blue' | 'amber' | 'purple' | string

interface ColorStyles {
  bg: string
  text: string
  btn: string
  border: string
  price: string
}

const colorMap: Record<PlanColor, ColorStyles> = {
  blue: {
    bg: "bg-blue-50",
    text: "text-blue-800",
    btn: "bg-blue-600 hover:bg-blue-700",
    border: "border-blue-100",
    price: "text-blue-600"
  },
  amber: {
    bg: "bg-amber-50",
    text: "text-amber-800",
    btn: "bg-amber-600 hover:bg-amber-700",
    border: "border-amber-100",
    price: "text-amber-600"
  },
  purple: {
    bg: "bg-purple-50",
    text: "text-purple-800",
    btn: "bg-purple-600 hover:bg-purple-700",
    border: "border-purple-100",
    price: "text-purple-600"
  },
  default: {
    bg: "bg-gray-50",
    text: "text-gray-800",
    btn: "bg-gray-600 hover:bg-gray-700",
    border: "border-gray-100",
    price: "text-gray-600"
  }
}

interface Plan {
  _id: string
  name: string
  price: number
  commission: string
  features: string[]
  validity: string
  popular?: boolean
  color?: PlanColor
}

const MyPlans = () => {
  const [plans, setPlans] = useState<Plan[]>([])
  const [expandedPlan, setExpandedPlan] = useState<number | null>(null)
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null)
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [driverId, setDriverId] = useState<string>()
  const [driver, setDriver] = useState<any>()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        toast.loading("Loading plans...", { id: "loading-plans" })

        const plansResponse = await axios.get(
          `${process.env.NEXT_PUBLIC_baseURL}/api/driver2/getAllDriverPlans`,
          { withCredentials: true }
        )

        const transformedPlans = plansResponse.data.plans.map((plan: any) => ({
          _id: plan._id,
          name: plan.name,
          price: plan.price,
          commission: `${plan.commission}% commission`,
          features: getFeaturesForPlan(plan.name),
          validity: "LIFETIME",
          popular: plan.name.toLowerCase() === "prime",
          color: plan.name.toLowerCase() === "prime" ? "amber" :
            plan.name.toLowerCase() === "regular" ? "blue" :
              "purple"
        }))

        setPlans(transformedPlans)

        const driverResponse = await axios.get(
          `${process.env.NEXT_PUBLIC_baseURL}/api/driver/getCurrentDriver`,
          { withCredentials: true }
        )
        setCurrentPlanId(driverResponse.data.driver?.pilotType?._id || null)
        setSelectedPlanId(driverResponse.data.driver?.pilotType?._id || null)
        setDriverId(driverResponse.data.driver._id)
        setDriver(driverResponse.data.driver)
        toast.success("Plans loaded successfully", { id: "loading-plans" })
      } catch (error) {
        console.error("Failed to fetch data:", error)
        toast.error("Failed to load plans", { id: "loading-plans" })
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const getFeaturesForPlan = (planName: string): string[] => {
    const name = planName.toLowerCase()
    if (name.includes("prime plus")) {
      return ["AIRPORT/STATION", "LOCAL RIDES", "OUTSTATION"]
    } else if (name.includes("prime")) {
      return ["AIRPORT/STATION", "LOCAL RIDES", "OUTSTATION"]
    } else {
      return ["AIRPORT/STATION", "LOCAL RIDES"]
    }
  }

  const getColorStyles = (color?: PlanColor): ColorStyles => {
    if (!color) return colorMap.default
    return colorMap[color] || colorMap.default
  }

  const handlePlanSelect = async (planId: string) => {
    try {
      setIsSubmitting(true);
      const toastId = toast.loading("Processing your payment...");

      const selectedPlan = plans.find(plan => plan._id === planId);
      if (!selectedPlan) {
        toast.error("Selected plan not found", { id: toastId });
        setIsSubmitting(false);
        return;
      }

      const rupeeAmount = Math.ceil(selectedPlan.price * 1.05 * 1.03);
      const amountInPaise = rupeeAmount * 100;

      const razorpayRes = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/razorpay/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: 'INR',
          receipt: `receipt_${Date.now()}`
        })
      });

      const { id: razorpayOrderId } = await razorpayRes.json();

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: amountInPaise,
        currency: 'INR',
        name: 'TXIGO',
        description: `Subscription Plan: ${selectedPlan.name}`,
        order_id: razorpayOrderId,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/razorpay/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response)
            });

            if (!verifyRes.ok) {
              toast.error("Payment verification failed", { id: toastId });
              return;
            }

            const planUpdateRes = await axios.put(
              `${process.env.NEXT_PUBLIC_baseURL}/api/driver2/setPilotType`,
              { driverId, planId },
              { withCredentials: true }
            );

            if (planUpdateRes.data.success) {
              setCurrentPlanId(planId);
              toast.success("Plan activated successfully!", { id: toastId });
            } else {
              toast.error(planUpdateRes.data.message || "Failed to update plan", { id: toastId });
            }
          } catch (err: any) {
            console.error("Payment success but plan update failed:", err);
            toast.error(err.response?.data?.message || "Plan update error", { id: toastId });
          } finally {
            setIsSubmitting(false);
          }
        },
        prefill: {
          name: driver?.name || "",
          email: driver?.email || "",
          contact: driver?.phone || "",
        },
        theme: { color: '#3399cc' },
        modal: {
          ondismiss: () => {
            toast.dismiss(toastId);
            setIsSubmitting(false);
            toast.error("Payment cancelled", { duration: 2000 });
          }
        }
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (response: any) => {
          toast.dismiss(toastId);
          setIsSubmitting(false);
          toast.error(`Payment failed: ${response.error.description}`);
        });
        rzp.open();
      } else {
        toast.error("Razorpay SDK not loaded", { id: toastId });
        setIsSubmitting(false);
      }

    } catch (error: any) {
      console.error("Error in handlePlanSelect:", error);
      toast.error(error.message || "Something went wrong");
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  if (isLoading) {
    return (
      <Layout activePath="/driver/my-plans">
        <div className="container mx-auto px-4 py-8 text-center">
          Loading plans...
        </div>
      </Layout>
    )
  }

  return (
    <Layout activePath="/driver/my-plans">
      <div className="hidden md:block container mx-auto px-4">
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => {
            const colors = getColorStyles(plan.color)
            const isCurrentPlan = currentPlanId === plan._id
            const isSelected = selectedPlanId === plan._id

            return (
              <div key={plan._id} className="flex flex-col h-full">
                {plan.popular && (
                  <div className="self-center -mb-2 z-10">
                    <Badge className={`text-xs px-3 py-1 ${colors.btn} text-white font-bold`}>
                      MOST POPULAR
                    </Badge>
                  </div>
                )}

                <Card
                  className={`flex-1 transition-all hover:scale-[1.02] border ${colors.border} hover:shadow-lg ${isSelected ? "ring-2 ring-offset-2" : ""
                    }`}
                  onClick={() => !isCurrentPlan && setSelectedPlanId(plan._id)}
                >
                  <CardHeader className={`pb-0 px-4 pt-4 ${colors.bg} rounded-t-lg`}>
                    <div className={`text-md font-black tracking-wide text-center uppercase ${colors.text}`}>
                      {plan.name}
                      {isCurrentPlan && (
                        <span className="ml-2 text-xs font-normal text-green-600">(Current Plan)</span>
                      )}
                    </div>
                    <CardTitle className={`text-3xl font-extrabold text-center mt-3 ${colors.price}`}>
                      ₹{plan.price}
                    </CardTitle>
                      <p className="text-xs font-light ">GST and Gateway charges are applicable</p>
                  </CardHeader>

                  <CardContent className="px-4 py-3 space-y-3 text-xs">
                    <div className="flex justify-between font-bold">
                      <span className="text-gray-500">COMMISSION:</span>
                      <span>{plan.commission}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span className="text-gray-500">VALIDITY:</span>
                      <span>{plan.validity}</span>
                    </div>
                    <div className="pt-2">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-gray-500 text-xs uppercase">RIDE TYPES:</h4>
                        <div className="text-right">
                          {plan.features.map((f, i) => (
                            <div key={i} className="text-xs font-semibold">
                              {f}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="px-4 pb-4 pt-2">
                    <Button
                      className={`w-full h-10 ${colors.btn} text-white font-bold text-sm`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handlePlanSelect(plan._id)
                      }}
                      disabled={isSubmitting || isCurrentPlan}
                    >
                      {isSubmitting ? "PROCESSING..." :
                        isCurrentPlan ? "CURRENT PLAN" :
                          plan.popular ? 'GET STARTED' : 'CHOOSE PLAN'}
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            )
          })}
        </div>
      </div>

      <div className="md:hidden container mx-auto px-2">
        <div className="flex flex-col space-y-4">
          {plans.map((plan, index) => {
            const colors = getColorStyles(plan.color)
            const isExpanded = expandedPlan === index
            const isCurrentPlan = currentPlanId === plan._id

            return (
              <div key={plan._id} className="w-full">
                <div
                  className={`flex items-center justify-between border rounded-xl p-4 transition-all duration-300 transform bg-white/80 backdrop-blur-md shadow-md hover:shadow-xl hover:scale-[1.02] ${colors.border}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <div className={`text-sm font-bold ${colors.text}`}>{plan.name}</div>
                      {isCurrentPlan && (
                        <span className="text-xs text-green-600">(Current)</span>
                      )}
                      {plan.popular && (
                        <Badge className={`text-[10px] px-1.5 py-0.5 ${colors.btn} text-white`}>
                          POPULAR
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center space-x-3 mt-2 text-[10px] text-gray-400 font-semibold uppercase">
                      <span className="w-12">Price</span>
                      <span className="w-16">Validity</span>
                      <span className="w-20">Commission</span>
                    </div>

                    <div className="flex items-center space-x-3 text-sm mt-0.5">
                      <span className={`w-12 font-extrabold ${colors.price}`}>₹{plan.price} </span>
                      <span className="w-16">Lifetime</span>
                      <span className="w-20">{plan.commission.split(' ')[0]}</span>
                    </div>
                      <p className="text-xs text-red-600">GST and Gateway charges are applicable</p>

                    <div
                      className="flex items-center mt-2 text-xs text-gray-600 cursor-pointer select-none"
                      onClick={() => setExpandedPlan(isExpanded ? null : index)}
                    >
                      <span className="font-semibold">Trip Types</span>
                      {isExpanded ? (
                        <ChevronUp size={14} className="ml-1" />
                      ) : (
                        <ChevronDown size={14} className="ml-1" />
                      )}
                    </div>

                    {isExpanded && (
                      <div className="mt-1 pl-2 text-xs space-y-1 text-gray-700">
                        {plan.features.map((type, i) => (
                          <div key={i}>• {type}</div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pl-4">
                    <Button
                      className={`h-8 px-4 ${colors.btn} text-white text-xs rounded-lg shadow-sm`}
                      onClick={() => handlePlanSelect(plan._id)}
                      disabled={isSubmitting || isCurrentPlan}
                    >
                      {isSubmitting ? "..." : isCurrentPlan ? "ACTIVE" : "BUY"}
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500 text-center">
        *Taxes and payment gateway charges may apply
      </div>
    </Layout>
  )
}

export default withDriverAuth(MyPlans)
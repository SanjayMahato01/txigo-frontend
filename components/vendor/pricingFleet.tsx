import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function PricingFleet() {
    const [isLoading, setIsLoading] = useState(false);
    const params = useSearchParams();
    const router = useRouter();

    const plans = [
        {
            category: "BASIC",
            highlight: true,
            items: [
                {
                    _id: "683d947a9d6f7eabafe35d7e",
                    category: "BASIC",
                    name: "SILVER",
                    price: "₹5,000",
                    originalPrice: "",
                    fleets: "Upto 5 fleets",
                    services: "Airport Transfers",
                    commission: "10% commission",
                    support: "Mail support",
                    validity: "6 months",
                    incentives: "",
                    buttonVariant: "silver",
                    badgeColor: "bg-gray-100 text-gray-800 border border-gray-300",
                    cardBorder: "border-gray-300",
                    popular: false,
                    featured: false
                },
                {
                    _id: "683d947a9d6f7eabafe35d7f",
                    category: "BASIC",
                    name: "GOLD",
                    price: "₹10,000",
                    originalPrice: "",
                    fleets: "Upto 5 fleets",
                    services: "Airport + Rental + Outstation",
                    commission: "10% commission",
                    support: "WhatsApp + Mail",
                    validity: "9 months",
                    incentives: "",
                    buttonVariant: "gold",
                    badgeColor: "bg-amber-50 text-amber-800 border border-amber-200",
                    cardBorder: "border-amber-200",
                    popular: false,
                    featured: true
                },
                {
                    _id: "683d947a9d6f7eabafe35d80",
                    category: "BASIC",
                    name: "DIAMOND",
                    price: "₹15,000",
                    originalPrice: "",
                    fleets: "Upto 5 fleets",
                    services: "Airport + Rental + Outstation",
                    commission: "No commission",
                    support: "Call + WhatsApp + Mail",
                    validity: "12 months",
                    incentives: "",
                    buttonVariant: "diamond",
                    badgeColor: "bg-blue-50 text-blue-800 border border-blue-200",
                    cardBorder: "border-blue-200",
                    popular: true,
                    featured: true
                }
            ]
        },
        {
            category: "STANDARD",
            highlight: true,
            items: [
                {
                    _id: "683d947a9d6f7eabafe35d81",
                    category: "STANDARD",
                    name: "SILVER",
                    price: "₹10,000",
                    originalPrice: "",
                    fleets: "Upto 10 fleets",
                    services: "Airport Transfers",
                    commission: "5%-10% commission",
                    support: "Mail support",
                    validity: "6 months",
                    incentives: "",
                    buttonVariant: "silver",
                    badgeColor: "bg-gray-100 text-gray-800 border border-gray-300",
                    cardBorder: "border-gray-300",
                    popular: false,
                    featured: false
                },
                {
                    _id: "683d947a9d6f7eabafe35d82",
                    category: "STANDARD",
                    name: "GOLD",
                    price: "₹15,000",
                    originalPrice: "",
                    fleets: "Upto 10 fleets",
                    services: "Airport + Rental + Outstation",
                    commission: "0%-10% commission",
                    support: "WhatsApp + Mail",
                    validity: "9 months",
                    incentives: "After 5 rides bonus",
                    buttonVariant: "gold",
                    badgeColor: "bg-amber-50 text-amber-800 border border-amber-200",
                    cardBorder: "border-amber-200",
                    popular: true,
                    featured: true
                },
                {
                    _id: "683d947a9d6f7eabafe35d83",
                    category: "STANDARD",
                    name: "DIAMOND",
                    price: "₹20,000",
                    originalPrice: "",
                    fleets: "Upto 10 fleets",
                    services: "Airport + Rental + Outstation",
                    commission: "Zero commission",
                    support: "Call + WhatsApp + Mail",
                    validity: "12 months",
                    incentives: "After 5 rides bonus",
                    buttonVariant: "diamond",
                    badgeColor: "bg-blue-50 text-blue-800 border border-blue-200",
                    cardBorder: "border-blue-200",
                    popular: false,
                    featured: true
                }
            ]
        },
        {
            category: "PREMIUM",
            highlight: true,
            items: [
                {
                    _id: "683d947a9d6f7eabafe35d84",
                    category: "PREMIUM",
                    name: "SILVER",
                    price: "₹25,000",
                    originalPrice: "",
                    fleets: "Upto 25 fleets",
                    services: "Airport Transfers",
                    commission: "0-10% commission",
                    support: "Mail support",
                    validity: "6 months",
                    incentives: "After 5 rides bonus",
                    buttonVariant: "silver",
                    badgeColor: "bg-gray-100 text-gray-800 border border-gray-300",
                    cardBorder: "border-gray-300",
                    popular: false,
                    featured: false
                },
                {
                    _id: "683d947a9d6f7eabafe35d85",
                    category: "PREMIUM",
                    name: "GOLD",
                    price: "₹35,000",
                    originalPrice: "",
                    fleets: "Upto 25 fleets",
                    services: "Airport + Rental + Outstation",
                    commission: "0%-10% commission",
                    support: "WhatsApp + Mail",
                    validity: "9 months",
                    incentives: "After 5 rides bonus",
                    buttonVariant: "gold",
                    badgeColor: "bg-amber-50 text-amber-800 border border-amber-200",
                    cardBorder: "border-amber-200",
                    popular: false,
                    featured: true
                },
                {
                    _id: "683d947a9d6f7eabafe35d86",
                    category: "PREMIUM",
                    name: "DIAMOND",
                    price: "₹50,000",
                    originalPrice: "",
                    fleets: "Upto 25 fleets",
                    services: "Airport + Rental + Outstation",
                    commission: "0 commission",
                    support: "Call + WhatsApp + Mail",
                    validity: "12 months",
                    incentives: "After 5 rides bonus",
                    buttonVariant: "diamond",
                    badgeColor: "bg-blue-50 text-blue-800 border border-blue-200",
                    cardBorder: "border-blue-200",
                    popular: true,
                    featured: true
                }
            ]
        }
    ];

    const handlePlanSelect = async (selectedPlan: {
        id?: string;
        _id?: string;
        name: string;
        validity: string;
        price: string;
        [key: string]: any;
    }) => {
        setIsLoading(true);

        try {
            const vendorId = params?.get("id");
            const baseAmount = Number(selectedPlan.price.replace(/[₹,]/g, ""));
            const totalAmount = Math.ceil(baseAmount * 1.05 * 1.03); // Add 5% + 3%, round to nearest whole ₹

            // 1. Create Razorpay Order from your backend
            const orderRes = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/razorpay/create-order`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: totalAmount * 100, // Convert to paisa
                    currency: 'INR',
                    receipt: `vendor_plan_${Date.now()}`
                })
            });

            const orderData = await orderRes.json();
            if (!orderRes.ok || !orderData.id) throw new Error("Failed to create Razorpay order");

            // 2. Configure Razorpay Options
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
                amount: totalAmount * 100,
                currency: 'INR',
                name: 'TXIGO',
                description: `Vendor Plan: ${selectedPlan.name}`,
                order_id: orderData.id,
                handler: async function (response: any) {
                    // 3. Verify payment on the server
                    const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/razorpay/verify`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(response)
                    });

                    const verifyData = await verifyRes.json();
                    if (!verifyRes.ok || !verifyData.success) {
                        alert("Payment verification failed");
                        return;
                    }

                    // 4. Assign plan after successful payment
                    const planResponse = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/add-plan/${vendorId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            planId: selectedPlan._id,
                            validity: selectedPlan.validity,
                            price: selectedPlan.price,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpayOrderId: response.razorpay_order_id
                        })
                    });

                    const planData = await planResponse.json();
                    if (!planResponse.ok) throw new Error(planData.error || 'Plan assignment failed');

                    router.push("/vendor/thank-you");
                },
                prefill: {
                    name: selectedPlan.name,
                    email: '', // Optional
                    contact: '', // Optional
                },
                theme: { color: '#3399cc' }
            };

            // 5. Open Razorpay Modal
            if (window && (window as any).Razorpay) {
                const rzp = new (window as any).Razorpay(options);
                rzp.open();
            } else {
                alert("Razorpay SDK not loaded.");
            }

        } catch (error: any) {
            console.error("Error:", error);
            alert(error.message);
        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        document.body.appendChild(script);
    }, []);

    return (
        <div className="container mx-auto py-12 px-4 space-y-20">
            <div className="text-center mb-16">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Vendor Plans</h2>
                <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                    Choose the perfect plan for your fleet management needs with our tiered pricing options
                </p>
            </div>

            {plans.map((plan) => (
                <div key={plan.category} className="space-y-10">
                    {/* Section Heading */}
                    <div className="text-center">
                        <h3
                            className={`text-3xl font-bold text-white inline-block px-6 py-3 rounded-full shadow-md uppercase ${plan.category === "Silver"
                                ? "bg-gradient-to-r from-gray-400 to-gray-500"
                                : plan.category === "Gold"
                                    ? "bg-gradient-to-r from-yellow-400 to-yellow-500"
                                    : plan.category === "Diamond"
                                        ? "bg-gradient-to-r from-blue-600 to-purple-700"
                                        : "bg-gray-700"
                                }`}
                        >
                            {plan.category} PLANS
                        </h3>
                        <div className="w-24 h-1 bg-gradient-to-r from-primary to-blue-500 mx-auto mt-4 rounded-full"></div>
                    </div>

                    {/* Cards */}
                    <div className="grid gap-8 md:grid-cols-3">
                        {plan.items.map((item) => (
                            <div key={`${plan.category}-${item.name}`} className={`relative ${item.featured ? "md:row-span-1" : ""}`}>
                                {item.popular && (
                                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                        <Badge className="bg-gradient-to-r from-amber-400 to-amber-500 text-white shadow-lg">
                                            Most Popular
                                        </Badge>
                                    </div>
                                )}

                                <Card
                                    className={`h-full transition-all duration-300 hover:scale-[1.02] hover:shadow-xl border-t-4 ${item.cardBorder} ${item.popular ? "border-t-primary shadow-md" : "border-t-transparent"
                                        } ${item.featured ? "border-2 border-primary/20" : ""}`}
                                >
                                    <CardHeader className="pb-4">
                                        {/* Plan Name Badge */}
                                        <div
                                            className={`w-fit mx-auto px-6 py-2 text-white text-xl font-bold rounded-full shadow-md uppercase tracking-wide ${item.name.toUpperCase() === "GOLD"
                                                ? "bg-gradient-to-r from-yellow-400 to-yellow-500"
                                                : item.name.toUpperCase() === "SILVER"
                                                    ? "bg-gradient-to-r from-gray-400 to-gray-500"
                                                    : item.name.toUpperCase() === "DIAMOND"
                                                        ? "bg-gradient-to-r from-blue-600 to-purple-700"
                                                        : "bg-gray-700"
                                                } ${item.featured ? "scale-105" : ""}`}
                                        >
                                            {item.name}
                                        </div>

                                        {/* Price */}
                                        <div className="text-center mt-4">
                                            <CardTitle className="text-3xl font-bold text-red-600">{item.price}</CardTitle>
                                            <p className="text-xs text-red-500 mt-1">GST and Gateway charges are applicable</p>
                                            {item.originalPrice && (
                                                <p className="text-gray-500 line-through mt-1">{item.originalPrice}</p>
                                            )}
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-4 flex-grow">
                                        <div className="space-y-3">
                                            <div className="flex justify-between py-2 border-b">
                                                <span className="text-gray-600">Fleets:</span>
                                                <span className="font-medium text-gray-900">{item.fleets}</span>
                                            </div>
                                            <div className="flex justify-between py-2 border-b">
                                                <span className="text-gray-600">Services:</span>
                                                <span className="font-medium text-gray-900 text-right">{item.services}</span>
                                            </div>
                                            <div className="flex justify-between py-2 border-b">
                                                <span className="text-gray-600">Commission:</span>
                                                <span className="font-medium text-gray-900">{item.commission}</span>
                                            </div>
                                            <div className="flex justify-between py-2 border-b">
                                                <span className="text-gray-600">Support:</span>
                                                <span className="font-medium text-gray-900">{item.support}</span>
                                            </div>
                                            <div className="flex justify-between py-2 border-b">
                                                <span className="text-gray-600">Validity:</span>
                                                <span className="font-medium text-gray-900">{item.validity}</span>
                                            </div>
                                            {item.incentives && (
                                                <div className="flex justify-between py-2 border-b">
                                                    <span className="text-gray-600">Incentives:</span>
                                                    <span className="font-medium text-green-600">{item.incentives}</span>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>

                                    <CardFooter className="mt-6">
                                        <Button
                                            onClick={() => handlePlanSelect(item)}
                                            disabled={isLoading}
                                            className={`w-full py-6 rounded-lg text-lg font-semibold transition-all ${item.buttonVariant === "gold"
                                                ? "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-white shadow-md hover:shadow-lg"
                                                : item.buttonVariant === "diamond"
                                                    ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg"
                                                    : item.name.toUpperCase() === "SILVER"
                                                        ? "bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white shadow-md hover:shadow-lg"
                                                        : "bg-white text-gray-900 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 shadow-sm hover:shadow-md"
                                                } ${item.featured ? "scale-105" : ""}`}
                                        >
                                            Get Started
                                        </Button>
                                    </CardFooter>
                                </Card>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            {/* Bottom Section */}
            <div className="text-center mt-16 bg-gray-50 rounded-xl py-8 px-6 border border-gray-200">
                <h3 className="text-2xl font-semibold text-gray-900 mb-3">Need help choosing?</h3>
                <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                    Contact our sales team to discuss which plan works best for your business requirements.
                </p>
                <Button variant="outline" className="border-primary text-primary hover:bg-primary/10 px-8 py-4">
                    Contact Sales
                </Button>
            </div>
        </div>

    );
}
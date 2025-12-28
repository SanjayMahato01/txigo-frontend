"use client"

import { withDriverAuth } from "@/components/driver/DriverAuthWrapper"
import Layout from "@/components/driver/DriverLayout"
import { useState } from "react";

const DriverDashboard = () => {
    const [isOnDuty, setIsOnDuty] = useState(false);

    // Dummy location (New Delhi coordinates)
    const dummyLocation = {
        lat: 28.6139,
        lng: 77.2090
    };

    const toggleDutyStatus = () => {
        setIsOnDuty(!isOnDuty);
    };
    const staticMapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${dummyLocation.lat},${dummyLocation.lng}&zoom=13&size=600x300&maptype=roadmap&markers=color:red%7C${dummyLocation.lat},${dummyLocation.lng}&key=YOUR_DUMMY_KEY`;
    return (
        <>
            <Layout activePath="/driver/dashboard">
                <div className="h-full bg-gray-50 p-4">
                    <div className="bg-white p-6 rounded-xl shadow-lg max-w-4xl mx-auto">
                        {/* Header with Toggle Switch */}
                        <div className="flex flex-col items-center justify-center mb-8 space-y-4">
                            {/* Animated Toggle Switch */}
                            <div className="flex flex-col items-center">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={isOnDuty}
                                        onChange={toggleDutyStatus}
                                    />
                                    <div className={`
                w-24 h-12 rounded-full peer
                ${isOnDuty ? 'bg-green-500' : 'bg-gray-300'}
                transition-colors duration-300
                shadow-inner
              `}>
                                        <div className={`
                  absolute top-1 left-1 bg-white rounded-full h-10 w-10
                  flex items-center justify-center text-2xl
                  transition-transform duration-300
                  ${isOnDuty ? 'translate-x-12' : 'translate-x-0'}
                  shadow-md
                  ${isOnDuty ? 'text-green-500' : 'text-gray-500'}
                `}>
                                            {isOnDuty ? '🚕' : '⏸️'}
                                        </div>
                                    </div>
                                </label>

                                {/* Status Text */}
                                <span className={`mt-3 text-2xl font-bold ${isOnDuty ? 'text-green-600' : 'text-gray-500'}`}>
                                    {isOnDuty ? 'ON DUTY' : 'OFF DUTY'}
                                </span>
                                <p className={`text-sm ${isOnDuty ? 'text-green-500' : 'text-gray-400'}`}>
                                    {isOnDuty ? 'Available for ride requests' : 'Currently unavailable'}
                                </p>
                            </div>
                        </div>
                        <div className="mt-6 text-center animate-fadeIn">
                            {!isOnDuty ? (
                                <div className="flex flex-col items-center bg-yellow-50 p-6 rounded-xl border border-yellow-100">
                                    <div className="text-5xl mb-4">🛌</div>
                                    <h2 className="text-xl font-semibold text-gray-600">You are currently off duty</h2>
                                    <p className="text-gray-500 mt-2">Please go on duty to start earning.</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center bg-green-50 p-6 rounded-xl border border-green-100">
                                    <div className="text-5xl mb-4">🎉</div>
                                    <h2 className="text-xl font-semibold text-green-600">Congratulations!</h2>
                                    <p className="text-gray-600 mt-2">You are available for new orders. Go to upcoming ride section to accept the new booking.</p>
                                </div>
                            )}
                        </div>


                    </div>
                </div>
            </Layout>
        </>
    )

}

export default withDriverAuth(DriverDashboard)

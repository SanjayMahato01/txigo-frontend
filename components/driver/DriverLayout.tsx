"use client"

import { Navbar } from './DriverNavbar';
import { useState } from 'react';

const navItems = [
  { icon: '🏠', text: 'Home', href: '/driver/dashboard' },
  { icon: '📝', text: 'My Details', href: '/driver/my-details' },
  { icon: '🗓️', text: 'My Plans', href: '/driver/my-plans' },
  { icon: '🚗', text: 'Upcoming Rides', href: '/driver/upcoming-rides' },
  { icon: '💳', text: 'Wallet', href: '/driver/wallet' },
  { icon: '💰', text: 'Earnings', href: '/driver/earnings' },
  { icon: '👥', text: 'Refer & Earn', href: '/driver/referral' },
  { icon: '❓', text: 'Help & Support', href: '/driver/support' },
  { icon: '🎯', text: 'Incentives', href: '/driver/incentives' },
  { icon: '⚙️', text: 'Settings', href: '/driver/settings' }
];

const userProfile = {
  name: 'John Doe',
  phone: '+91 9876543210',
  imageUrl: '/profile-placeholder.jpg',
};

export default function Layout({ children, activePath }: { children: React.ReactNode, activePath: string }) {
  const [earning, setEarning] = useState(0);

  const handleLogout = () => {
    // Your logout logic here
    console.log('Logging out...');
  };

  return (
    <div className="min-h-screen  flex flex-col">
      <Navbar
        todaysEarning={earning}
        userProfile={userProfile}
        navItems={navItems}
        activePath={activePath}
        onLogout={handleLogout}
      />
      
      {/* Main Content - separate from Navbar */}
      <main className="flex-1 md:ml-64 h-screen  overflow-hidden p-4 bg-gray-100">
        {children}
      </main>
    </div>
  );
}
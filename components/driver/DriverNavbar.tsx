import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

type NavItem = {
  icon: string;
  text: string;
  href: string;
};

type UserProfile = {
  name: string;
  phone: string;
  imageUrl: string;
};

type NavbarProps = {
  todaysEarning?: number;
  userProfile: UserProfile;
  navItems: NavItem[];
  activePath: string;
  logo?: React.ReactNode;
  onLogout?: () => void;
};

export const Navbar = ({
  todaysEarning = 0,
  userProfile,
  navItems,
  activePath,
  logo = <span className="font-bold text-xl">MyApp</span>,
  onLogout
}: NavbarProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Prevent body scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  return (
    <div className="relative">
      {/* Top Bar - Lower z-index than mobile sidebar */}
      <header className="bg-blue-600 text-white p-4 sticky top-0 z-30 overflow-hidden">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-white focus:outline-none"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            {logo}
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="bg-blue-700 px-4 py-2 rounded-lg flex items-center">
              <span className="mr-2">Today's Earning:</span>
              <span className="font-bold">₹{todaysEarning.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar - Higher z-index than navbar */}
      <div className={`fixed inset-0 z-40 ${isMobileMenuOpen ? 'block' : 'hidden'} md:hidden`}>
        {/* Blur Overlay */}
        <div 
          className="absolute inset-0 bg-black/30 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        
        {/* Sidebar Content - 80% width */}
        <div 
          className={`absolute left-0 top-0 h-full w-4/5 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-4 h-full flex flex-col overflow-y-auto">
            {/* Profile Section */}
            <div className="flex items-center space-x-4 mb-8 p-4 bg-gray-100 rounded-lg">
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-600">
                <Image 
                  src={userProfile.imageUrl} 
                  alt="Profile" 
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-semibold text-gray-800">{userProfile.name}</p>
                <p className="text-gray-600 text-sm">{userProfile.phone}</p>
              </div>
            </div>

            {/* Navigation Items */}
            <nav className="space-y-2 flex-1">
              {navItems.map((item) => (
                <Link
                  href={item.href}
                  key={item.href}
                  className={`
                    flex items-center space-x-3 p-3 rounded-lg transition-colors
                    ${activePath === item.href ? 
                      'bg-yellow-400 text-gray-900 font-bold' : 
                      'text-gray-700 hover:bg-gray-200'}
                  `}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.text}</span>
                </Link>
              ))}
            </nav>

            {/* Logout Button */}
            <div className="mt-auto py-4">
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onLogout?.();
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2"
              >
                <span>🚪</span>
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar - Fixed position */}
      <aside className="hidden md:block fixed top-0 left-0 h-screen w-64 bg-white shadow-lg pt-16">
        <div className="h-[calc(100vh-4rem)] flex flex-col">
          {/* Profile Section - Sticky top */}
          <div className="sticky top-16 z-10 bg-white pt-4 pb-2 px-4">
            <div className="flex items-center space-x-4 p-4 bg-gray-100 rounded-lg">
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-600">
                <Image 
                  src={userProfile.imageUrl} 
                  alt="Profile" 
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-semibold text-gray-800">{userProfile.name}</p>
                <p className="text-gray-600 text-sm">{userProfile.phone}</p>
              </div>
            </div>
          </div>

          {/* Navigation Items - Scrollable area */}
          <nav className="flex-1 overflow-y-auto px-4 py-2">
            {navItems.map((item) => (
              <Link
                href={item.href}
                key={item.href}
                className={`
                  flex items-center space-x-3 p-3 rounded-lg transition-colors mb-2
                  ${activePath === item.href ? 
                    'bg-yellow-400 text-gray-900 font-bold' : 
                    'text-gray-700 hover:bg-gray-200'}
                `}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.text}</span>
              </Link>
            ))}
          </nav>

          {/* Logout Button - Sticky bottom */}
          <div className="sticky bottom-0 bg-white pt-2 pb-4 px-4 border-t border-gray-200">
            <button 
              onClick={onLogout}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2"
            >
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown, ChevronRight, Users, Car, Wallet, Banknote,
  Settings, HelpCircle, LogOut, DollarSign
} from "lucide-react";
import Image from "next/image";

interface SidebarItemProps {
  label: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  children?: React.ReactNode;
  className?: string;
  section?: string;
  subPaths?: string[]; // Added for active detection
}

const SidebarItem = ({
  label,
  icon,
  href,
  onClick,
  children,
  className,
  section,
  subPaths = [],
}: SidebarItemProps) => {
  const pathname = usePathname();
  const isActive = pathname === href;
  const hasChildren = !!children;

  const isSubPathActive = subPaths.some(path => (pathname ?? "").startsWith(path));
  const [open, setOpen] = useState(isSubPathActive);

  const getSectionStyle = () => {
    switch (section) {
      case "profile":
        return "bg-gradient-to-r from-blue-100 to-blue-200 border-l-4 border-blue-400 shadow-sm text-blue-800 font-semibold";
      case "business":
        return "bg-gradient-to-r from-purple-100 to-purple-200 border-l-4 border-purple-400 shadow-sm text-purple-800 font-semibold";
      case "money":
        return "bg-gradient-to-r from-green-100 to-green-200 border-l-4 border-green-400 shadow-sm text-green-800 font-semibold";
      default:
        return "";
    }
  };

  const handleClick = () => {
    if (hasChildren) {
      setOpen(!open);
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <div className={`mb-1 ${!href ? getSectionStyle() : ""} rounded-r-lg`}>
      <div
        onClick={handleClick}
        className={`flex items-center justify-between cursor-pointer px-4 py-3 rounded-lg transition-all duration-200 ${isActive
          ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white font-medium shadow-lg"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          } ${className ?? ""}`}
      >
        <div className="flex items-center gap-3">
          {icon && (
            <span className={`${isActive ? "text-white" : "text-orange-600"}`}>
              {icon}
            </span>
          )}
          {href && !onClick ? (
            <Link href={href} className="flex-grow">
              {label}
            </Link>
          ) : (
            <span className={`${isActive ? "text-white" : "text-gray-800"}`}>
              {label}
            </span>
          )}
        </div>

        {hasChildren &&
          (open ? (
            <ChevronDown
              className={`w-4 h-4 ${isActive ? "text-white" : "text-gray-500"}`}
            />
          ) : (
            <ChevronRight
              className={`w-4 h-4 ${isActive ? "text-white" : "text-gray-500"}`}
            />
          ))}
      </div>

      {open && children && <div className="pl-6 mt-1 space-y-1">{children}</div>}
    </div>
  );
};

export const VendorSidebar = ({ notificationCount }: { notificationCount?: number }) => {

  const handleLogout = async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/logout`, {
        method: "POST",
        credentials: "include",
      });
      window.location.href = "/vendor/login";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="w-64 md:block border-r bg-gray-50 shadow-sm">
      <div className="flex flex-col h-screen p-4 space-y-1">
        <div className="mb-6 pt-4 px-2">
          <div className="mb-6 px-2">
            <Image
              src="/txigo-logo.jpg"
              alt="Vendor Portal Logo"
              width={160}
              height={40}
              priority
            />
            <div className="w-16 h-1 bg-gradient-to-r from-orange-400 to-orange-600 mt-2 rounded-full"></div>
          </div>
          <div className="w-16 h-1 bg-gradient-to-r from-blue-400 to-indigo-400 mt-2 rounded-full"></div>
        </div>

        <div className="space-y-1 flex-1 overflow-y-auto">

          <SidebarItem
            label="My Profile"
            section="profile"
            subPaths={[
              "/vendor/my-details",
              "/vendor/my-plans",
              "/vendor/my-fleet",
              "/vendor/my-driver",
              "/vendor/wallet",
              "/vendor/bank"
            ]}
          >
            <SidebarItem label="My Details" href="/vendor/my-details" />
            <SidebarItem label="My Plans" href="/vendor/my-plans" />
            <SidebarItem label="My Fleets" href="/vendor/my-fleet" icon={<Car className="h-4 w-4" />} />
            <SidebarItem label="My Drivers" href="/vendor/my-driver" icon={<Users className="h-4 w-4" />} />
            <SidebarItem label="My Bank">
              <SidebarItem label="Wallet" href="/vendor/wallet" icon={<Wallet className="h-4 w-4" />} />
              <SidebarItem label="Bank" href="/vendor/bank" icon={<Banknote className="h-4 w-4" />} />
            </SidebarItem>
          </SidebarItem>

          <SidebarItem
            label={`My Business (${notificationCount})`}
            section="business"
            subPaths={[
              "/vendor/new-business",
              "/vendor/assign-drivers",
              "/vendor/trips-running",
              "/vendor/trip-executed",
              "/vendor/service-quality",
              "/vendor/penalty",
              "/vendor/business-alert"
            ]}
          >
            <SidebarItem label="New Business" href="/vendor/new-business" />
            <SidebarItem label="Assign Drivers" href="/vendor/assign-drivers" />
            <SidebarItem label="Trips Running" href="/vendor/trips-running" />
            <SidebarItem label="Trip Executed" href="/vendor/trip-executed" />
            <SidebarItem label="Service Quality" href="/vendor/service-quality" />
            <SidebarItem label="Penalty" href="/vendor/penalty" />
            <SidebarItem label="Business Alert History" href="/vendor/business-alert" />
          </SidebarItem>

          <SidebarItem
            label="Money Earn"
            section="money"
            subPaths={[
              "/vendor/earnings",
              "/vendor/incentive",
              "/vendor/bonus",
              "/vendor/overtime",
              "/vendor/tips",
              "/vendor/other-allow"
            ]}
          >
            <SidebarItem label="Earnings" href="/vendor/earnings" />
            <SidebarItem label="Incentive" href="/vendor/incentive" />
            <SidebarItem label="Bonus" href="/vendor/bonus" />
            <SidebarItem label="Over Time" href="/vendor/overtime" />
            <SidebarItem label="Tips" href="/vendor/tips" />
            <SidebarItem label="Other Allo" href="/vendor/other-allow" />
          </SidebarItem>

          <SidebarItem label="Driver Rewards" href="/vendor/rewards" icon={<DollarSign className="h-4 w-4" />} />
          <SidebarItem label="Manage Drivers" href="/vendor/manage-drivers" icon={<Users className="h-4 w-4" />} />
          <SidebarItem label="Manage Fleets" href="/vendor/manage-fleets" icon={<Car className="h-4 w-4" />} />
          <SidebarItem label="Help & Support" href="/vendor/help-support" icon={<HelpCircle className="h-4 w-4" />} />
          <SidebarItem label="Refer and Earn" href="/vendor/referAndEarn" icon={<DollarSign className="h-4 w-4" />} />
          <SidebarItem label="Settings" href="/vendor/settings" icon={<Settings className="h-4 w-4" />} />
          <SidebarItem
            label="Log Out"
            href="/logout"
            icon={<LogOut className="h-4 w-4" />}
            onClick={handleLogout}
            className="hover:bg-red-50 hover:text-red-600"
          />
        </div>

        <div className="mt-auto pb-6 px-2">
          <div className="text-xs text-gray-400 border-t pt-4">
            © {new Date().getFullYear()} Vendor Portal
          </div>
        </div>
      </div>
    </div>
  );
};

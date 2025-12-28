"use client";

import {
    Sidebar as SidebarComponent,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Home, User, Settings, Menu, ShoppingCart, Car, FolderMinus, CaseLowerIcon, User2, SearchIcon, CarTaxiFront, ListOrdered, RulerDimensionLine, VenusAndMarsIcon, TrendingUpIcon, AlertCircle, InfoIcon, BookMinusIcon, DeleteIcon, HardDriveIcon, Mail, CarIcon, ChartBar, Ticket, Share, StretchVertical, ChevronDown, ChevronRight, WalletCards } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { FaAngleDoubleLeft, FaAssistiveListeningSystems, FaBlog, FaFileInvoice, FaPencilAlt, FaStackOverflow } from "react-icons/fa";
import { IoDocument } from "react-icons/io5";

export function Sidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(true);
    const [driverMenuOpen, setDriverMenuOpen] = useState(false);

    const navItems = [
        { name: "Home", href: "/admin", icon: <Home size={18} /> },
        { name: "Users", href: "/admin/users", icon: <User2 size={18} /> },
        { name: "One Way Cabs", href: "/admin/oneWayCabs", icon: <Car size={18} /> },
        { name: "Outstation Cabs", href: "/admin/outstationCabs", icon: <Car size={18} /> },
        { name: "Rental Cabs", href: "/admin/rentalCabs", icon: <Car size={18} /> },
        { name: "Airport Cabs", href: "/admin/airportCabs", icon: <Car size={18} /> },
        { name: "Taxi Service Cabs", href: "/admin/taxiServiceCab", icon: <Car size={18} /> },
        { name: "Tempo And Traveller", href: "/admin/tempoTravellerCab", icon: <Car size={18} /> },
        { name: "Orders", href: "/admin/orders", icon: <ShoppingCart size={18} /> },
        { name: "Forms", href: "/admin/forms", icon: <FolderMinus size={18} /> },
        { name: "Careers", href: "/admin/careers", icon: <CaseLowerIcon size={18} /> },
        { name: "SeachList", href: "/admin/searchList", icon: <SearchIcon size={18} /> },
        { name: "Taxi Service", href: "/admin/taxi-services", icon: <CarTaxiFront size={18} /> },
        { name: "Create Order", href: "/admin/add-order", icon: <ListOrdered size={18} /> },
        { name: "Assign Driver", href: "/admin/assign-driver", icon: <FaAssistiveListeningSystems size={18} /> },
        { name: "Driver Request", href: "/admin/driverRequest", icon: <RulerDimensionLine size={18} /> },
        { name: "Driver Documents", href: "/admin/driver-document", icon: <IoDocument size={18} /> },
        { name: "Driver Content", href: "/admin/driverContent", icon: <RulerDimensionLine size={18} /> },
        { name: "Vendors", href: "/admin/vendors", icon: <VenusAndMarsIcon size={18} /> },
        { name: "Trip Executed", href: "/admin/trip-executed", icon: <FaStackOverflow size={18} /> },
        { name: "Trip Reviews", href: "/admin/trip-reviews", icon: <TrendingUpIcon size={18} /> },
        { name: "Penalties", href: "/admin/penalties", icon: <FaPencilAlt size={18} /> },
        { name: "Business Alert", href: "/admin/business-alert", icon: <AlertCircle size={18} /> },
        { name: "Incentive", href: "/admin/incentive", icon: <InfoIcon size={18} /> },
        { name: "Bonus", href: "/admin/bonus", icon: <BookMinusIcon size={18} /> },
        { name: "Driver Delete Requests", href: "/admin/driverDeleteRequest", icon: <DeleteIcon size={18} /> },
        { name: "Fleet Delete Requests", href: "/admin/carDeleteRequest", icon: <CarIcon size={18} /> },
        { name: "Send Notification", href: "/admin/send-notification", icon: <Mail size={18} /> },
        { name: "Support", href: "/admin/supportChat", icon: <ChartBar size={18} /> },
        { name: "Tickets", href: "/admin/tickets", icon: <Ticket size={18} /> },
        { name: "Referrals", href: "/admin/newReferral", icon: <Share size={18} /> },
        { name: "All Blogs", href: "/admin/blog", icon: <FaBlog size={18} /> },
        { name: "Add New Blog", href: "/admin/addNewBlog", icon: <FaAngleDoubleLeft size={18} /> },
        { name: "All Blogs Categories", href: "/admin/blogCategory", icon: <FaBlog size={18} /> },
        { name: "Add New Blog Category", href: "/admin/addNewBlogCategory", icon: <FaAngleDoubleLeft size={18} /> },
        { name: "Web Stories", href: "/admin/web-stories", icon: <StretchVertical size={18} /> },
        { name: "Invoice Generator", href: "/admin/invoice", icon: <FaFileInvoice size={18} /> },
        { name: "Corporate Invoice", href: "/admin/corporate-invoice", icon: <FaFileInvoice size={18} /> },
    ];

    const driverSubItems = [
        { name: "All Drivers", href: "/admin/driver/all-drivers", icon: <HardDriveIcon size={18} /> },
        { name: "Wallet Listing", href: "/admin/driver/wallet-listing", icon: <WalletCards size={18} /> },
        { name: "Drivers Data", href: "/admin/driver/drivers-data", icon: <User2 size={18} /> },
        { name: "Driver Tickets", href: "/admin/driver/driver-tickets", icon: <Ticket size={18} /> },
    ];

    const toggleSidebar = () => {
        setIsOpen(!isOpen);
    };

    const toggleDriverMenu = () => {
        setDriverMenuOpen(!driverMenuOpen);
    };

    return (
        <div className="relative">
            {/* Toggle button for small devices */}
            <Button
                onClick={toggleSidebar}
                className="md:hidden absolute top-4 left-4 z-10 rounded-full shadow-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle Sidebar</span>
            </Button>

            <SidebarComponent
                className={cn(
                    "transition-all duration-300 ease-in-out fixed top-0 left-0 h-full z-20",
                    isOpen ? "w-64" : "w-0 md:w-64",
                    "bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700"
                )}
            >
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel className={cn(
                            "transition-opacity px-4 py-2 text-sm font-medium text-gray-500 dark:text-gray-400",
                            isOpen ? "opacity-100" : "opacity-0"
                        )}>
                            Navigation
                        </SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {navItems.map((item) => (
                                    <SidebarMenuItem key={item.name}>
                                        <Link
                                            href={item.href}
                                            className={cn(
                                                "flex items-center gap-3 p-3 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition",
                                                pathname === item.href && "bg-gray-100 dark:bg-gray-700 font-medium",
                                                !isOpen && "justify-center"
                                            )}
                                        >
                                            {item.icon}
                                            {isOpen && <span>{item.name}</span>}
                                        </Link>
                                    </SidebarMenuItem>
                                ))}

                                {/* Driver Dropdown Menu */}
                                <SidebarMenuItem>
                                    <div className="flex flex-col">
                                        <button
                                            onClick={toggleDriverMenu}
                                            className={cn(
                                                "flex items-center gap-3 p-3 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition w-full",
                                                !isOpen && "justify-center"
                                            )}
                                        >
                                            <User2 size={18} />
                                            {isOpen && (
                                                <>
                                                    <span className="flex-1 text-left">Driver</span>
                                                    {driverMenuOpen ? (
                                                        <ChevronDown size={16} className="text-gray-500" />
                                                    ) : (
                                                        <ChevronRight size={16} className="text-gray-500" />
                                                    )}
                                                </>
                                            )}
                                        </button>
                                        {isOpen && driverMenuOpen && (
                                            <div className="ml-8 mt-1 space-y-1">
                                                {driverSubItems.map((item) => (
                                                    <Link
                                                        key={item.name}
                                                        href={item.href}
                                                        className={cn(
                                                            "flex items-center gap-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition",
                                                            pathname === item.href && "bg-gray-100 dark:bg-gray-700 font-medium"
                                                        )}
                                                    >
                                                        {item.icon}
                                                        <span>{item.name}</span>
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </SidebarMenuItem>
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
            </SidebarComponent>

            {/* Overlay for mobile */}
            {!isOpen && (
                <div
                    onClick={toggleSidebar}
                    className="md:hidden fixed top-0 left-0 w-full h-full bg-black/50 z-10 cursor-pointer"
                />
            )}
        </div>
    );
}
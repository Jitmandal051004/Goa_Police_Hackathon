"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, UserPlus, LogOut, X } from 'lucide-react';
import React from 'react';
import { useRouter } from "next/navigation";

interface NavbarVerticalProps {
    dashboardItems: string[];
    isOpen: boolean;
    onClose: () => void;
}

export const NavbarVertical = ({ dashboardItems, isOpen, onClose }: NavbarVerticalProps) => {
    const pathname = usePathname();
    const activeLink = pathname.split('/').pop() || '';
    const [showModal, setShowModal] = React.useState(false);
    const router = useRouter();

    const handleLogout = () => {
        fetch("/api/external/logout/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "DID": localStorage.getItem("DID") || "-1",
                "Email": localStorage.getItem("Email") || "-1",
            },
        })
        .then(res => {
            if (!res.ok) alert(`Logout failed: ${res.status}`);
            return res.json();
        })
        .then(data => {
            console.log("Logout successful:", data);
            // Clear local storage or any client-side session data
            localStorage.removeItem("DID");
            // Redirect to login page or homepage
            router.push("/login");
        })
        .catch(err => {
            console.error("Error during logout:", err);
            alert("Logout failed. Please try again.");
        });
        setShowModal(false);
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}
            
            {/* Navigation Sidebar */}
            <nav
                className={`
                    fixed lg:static
                    w-[260px] h-screen 
                    flex flex-col items-center justify-start gap-[30px] p-5 
                    bg-[#1a1a1a] border-r border-[#2a2a2a] 
                    transition-transform duration-300 ease-in-out z-50
                    overflow-y-auto
                    ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}
                style={{ top: 0, left: 0 }}
            >
                {/* Mobile Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 lg:hidden text-gray-300 hover:text-white hover:cursor-pointer"
                >
                    <X className="h-6 w-6" />
                </button>

                <div className={`w-full flex items-center justify-center rounded-2xl bg-[#2563EB] shadow-[0_2px_8px_rgba(0,0,0,0.2)] py-4
                    ${isOpen ? 'mt-10 mb-4' : 'my-[16px]'}`}
                >
                    <svg className="h-6 w-6 text-white mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0-1.657-1.343-3-3-3s-3 1.343-3 3 1.343 3 3 3 3-1.343 3-3zm0 0c0-1.657 1.343-3 3-3s3 1.343 3 3-1.343 3-3 3-3-1.343-3-3zm-6 8v-1a4 4 0 014-4h4a4 4 0 014 4v1" />
                    </svg>
                    <span className="text-[18px] font-semibold text-white text-center">Attendance System</span>
                </div>
                
                <div className='w-[90%] flex flex-col gap-[12px]'>
                    {dashboardItems.map(item => {
                        const isActive = activeLink === item.toLowerCase();
                        let icon = null;
                        if (item.toLowerCase().includes('job')) {
                            icon = <Briefcase className="h-5 w-5 mr-2" />;
                        } else if (item.toLowerCase().includes('re')) {
                            icon = <UserPlus className="h-5 w-5 mr-2" />;
                        }
                        return (
                            <Link
                                key={item}
                                href={`/onduty/${item.toLowerCase()}`}
                                className={`flex items-center h-[44px] px-4 py-3 rounded-[8px] text-[16px] font-semibold transition-all duration-200
                                    ${isActive ? 'bg-[#2563EB] text-white border-l-4 border-[#60A5FA]' : 'text-gray-300'}
                                    hover:bg-[#2a2a2a]`}
                                style={{ borderLeftWidth: isActive ? 3 : 0 }}
                                onClick={onClose} // Close mobile menu when link is clicked
                            >
                                {icon}
                                {item}
                            </Link>
                        );
                    })}
                </div>
                
                {/* Logout Button */}
                <button
                    className="absolute bottom-0 left-0 w-full flex items-center gap-2 px-6 py-3 bg-[#1a1a1a] text-gray-300 font-semibold border-t border-[#2a2a2a] transition-all duration-200 hover:bg-red-700 hover:text-white focus:outline-none hover:cursor-pointer"
                    onClick={() => setShowModal(true)}
                >
                    <LogOut className="h-5 w-5" />
                    Log out
                </button>

                {/* Confirmation Modal */}
                {showModal && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-[60]">
                        <div className="bg-[#18181b] rounded-xl shadow-lg p-8 w-[320px] flex flex-col items-center mx-4">
                            <LogOut className="h-8 w-8 text-red-500 mb-2" />
                            <div className="text-lg font-bold text-white mb-2">Confirm Logout</div>
                            <div className="text-gray-400 mb-6 text-center">Are you sure you want to log out?</div>
                            <div className="flex gap-4 w-full">
                                <button
                                    className="flex-1 py-2 rounded-md bg-gray-700 text-gray-200 hover:bg-gray-600 transition hover:cursor-pointer"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="flex-1 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition hover:cursor-pointer"
                                    onClick={handleLogout}
                                >
                                    Log out
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </nav>
        </>
    );
};
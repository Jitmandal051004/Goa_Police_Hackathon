"use client";
import { Menu } from 'lucide-react';
import { useMobileMenu } from './index';

interface NavbarHoriProps {
    content: string;
}

export const NavbarHori = ({ content }: NavbarHoriProps) => {
    const { toggleMobileMenu } = useMobileMenu();

    return (
        <div className="w-full h-[15%] p-2 flex flex-col justify-center px-[16px] relative">
            {/* Mobile Hamburger Button */}
            <button
                onClick={toggleMobileMenu}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 lg:hidden text-white hover:text-blue-400 transition-colors z-10"
            >
                <Menu className="h-6 w-6 hover:cursor-pointer" />
            </button>

            {/* Title and subtitle */}
            <div className="flex items-center justify-between">
                <div className="ml-10 lg:ml-0">
                    <div className="text-[24px] lg:text-[28px] text-white font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>
                        {content.toUpperCase()}
                    </div>
                    <div className="text-sm lg:text-base text-blue-200 font-normal mt-1">
                        Manage employee attendance
                    </div>
                </div>
                <div className='flex items-center gap-2 lg:gap-4'>
                    <button className="px-3 lg:px-4 py-2 bg-blue-400 text-white rounded-md hover:bg-blue-500 text-sm lg:text-base">
                        N
                    </button>
                    <button className="px-3 lg:px-4 py-2 bg-yellow-50 text-blue-400 rounded-md hover:bg-white text-sm lg:text-base">
                        P
                    </button>
                </div>
            </div>
        </div>
    );
};
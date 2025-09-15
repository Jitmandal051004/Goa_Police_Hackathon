"use client";
import React from "react";

// interface DashboardLayoutProps {
//     children: React.ReactNode;
//     dashboardItems: string[];
// }

//     export const DashboardLayout = async ({ children, dashboardItems }: DashboardLayoutProps) => {
//     return (
//         <div className="font-sans min-h-screen">
//             <div className="flex">
//                 <NavbarVertical dashboardItems={dashboardItems} />
//                 {children}
//             </div>
//         </div>
//     );
// };

import { MobileMenuProvider, useMobileMenu, NavbarVertical } from './index';

interface DashboardLayoutProps {
    children: React.ReactNode;
    dashboardItems: string[];
}

const DashboardLayoutContent = ({ children, dashboardItems }: DashboardLayoutProps) => {
    const { isMobileMenuOpen, closeMobileMenu } = useMobileMenu();

    return (
        <div className="font-sans min-h-screen">
            <div className="flex">
                <div className="lg:w-[260px] lg:sticky lg:top-0 h-screen">
                    <NavbarVertical 
                        dashboardItems={dashboardItems} 
                        isOpen={isMobileMenuOpen}
                        onClose={closeMobileMenu}
                    />
                </div>
                <div className="flex-1 lg:ml-0 w-screen">
                    {children}
                </div>
            </div>
        </div>
    );
};

export const DashboardLayout = ({ children, dashboardItems }: DashboardLayoutProps) => {
    return (
        <MobileMenuProvider>
            <DashboardLayoutContent dashboardItems={dashboardItems}>
                {children}
            </DashboardLayoutContent>
        </MobileMenuProvider>
    );
};
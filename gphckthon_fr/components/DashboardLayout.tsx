import { NavbarVertical } from "./index";

interface DashboardLayoutProps {
    children: React.ReactNode;
    dashboardItems: string[];
}

    export const DashboardLayout = async ({ children, dashboardItems }: DashboardLayoutProps) => {
    return (
        <div className="font-sans min-h-screen">
            <div className="flex">
                <NavbarVertical dashboardItems={dashboardItems} />
                {children}
            </div>
        </div>
    );
};

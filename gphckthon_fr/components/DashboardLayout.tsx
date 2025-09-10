import { NavbarHori, NavbarVertical } from "./index";

interface DashboardLayoutProps {
    children: React.ReactNode;
    dashboardItems: string[];
}

export const DashboardLayout = ({ children, dashboardItems }: DashboardLayoutProps) => {
    return (
        <div className="font-sans min-h-screen">
            <div className="flex">
                <NavbarVertical dashboardItems={dashboardItems} />
                <div className="flex-1 flex flex-col px-[16px]">
                    <NavbarHori />
                    <main className="flex flex-col gap-[32px] p-4 flex-1">
                        {children}
                    </main>
                    <footer className="flex gap-[24px] flex-wrap items-center justify-center p-2">
                        Footer content
                    </footer>
                </div>
            </div>
        </div>
    );
};

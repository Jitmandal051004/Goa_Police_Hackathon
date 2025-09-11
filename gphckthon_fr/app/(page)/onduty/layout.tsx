import { DashboardLayout } from "@/components/index";
import { dashboardUserItems } from "@/lib/constant";

export default function OndutyLayout({ children }: { children: React.ReactNode }) {
    return (
        <DashboardLayout dashboardItems={dashboardUserItems}>
            {children}
        </DashboardLayout>
    );
}


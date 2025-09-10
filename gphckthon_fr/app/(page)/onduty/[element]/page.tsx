import { dashboardUserItems } from "@/lib/constant";
import { redirect } from "next/navigation";

interface PageProps {
    params: Promise<{ element: string }>;
}

export default async function OndutyElement({ params }: PageProps) {
    const { element } = await params;
    const normalizedItems = dashboardUserItems.map((item) => item.toLowerCase().replace(/\s+/g, ""));
    if (normalizedItems.includes(element)) {
        switch (element) {
            case normalizedItems[0]: // "jobs"
                return <div>Jobs Page</div>;
            case normalizedItems[1]: // "settings"
                return <div>Settings Page</div>;
            default:
                redirect("/onduty/jobs");
                return null; // This line will never be reached
        }
    } else {
        redirect("/onduty/jobs");
        return null;
    }
}

// import { DataTable, NavbarHori } from "@/components/index";
// import { dashboardUserItems, jobRecords } from "@/lib/constant";
// import { redirect } from "next/navigation";

// interface PageProps {
//     params: Promise<{ element: string }>;
// }

// export default async function OndutyElement({ params }: PageProps) {
//     const { element } = await params;
//     const normalizedItems = dashboardUserItems.map((item) => 
//         item.toLowerCase().replace(/\s+/g, "")
//     );

//     if (normalizedItems.includes(element)) {
//         switch (element) {
//             case normalizedItems[0]: // "jobs"
//                 return (
//                     <div className="flex-1 flex flex-col px-[16px] bg-gray-900 min-h-screen">
//                         <NavbarHori content={element} />
//                         <main className="flex flex-col gap-[32px] p-4 flex-1">
//                             <div className="">
//                                 <DataTable data={jobRecords} />
//                             </div>
//                         </main>
//                     </div>
//                 );
            
//             case normalizedItems[1]: // "re-registration" 
//                 return (
//                     <div className="flex-1 flex flex-col px-[16px] bg-gray-900 min-h-screen">
//                         <NavbarHori content={element} />
//                         <main className="flex flex-col gap-[32px] p-4 flex-1">
//                             <div className="text-white text-xl">
//                                 Hello re-registration
//                             </div>
//                         </main>
//                     </div>
//                 );
            
//             default:
//                 redirect("/onduty/jobs");
//                 return null;
//         }
//     } else {
//         redirect("/onduty/jobs");
//         return null;
//     }
// }

// Updated imports in your page component
import { ResponsiveDataView, NavbarHori } from "@/components/index";
// OR if you prefer the CSS-only approach:
// import { ResponsiveDataViewCSS as ResponsiveDataView, NavbarHori } from "@/components/index";
import { dashboardUserItems, jobRecords } from "@/lib/constant";
import { redirect } from "next/navigation";

interface PageProps {
    params: Promise<{ element: string }>;
}

export default async function OndutyElement({ params }: PageProps) {
    const { element } = await params;
    const normalizedItems = dashboardUserItems.map((item) =>
        item.toLowerCase().replace(/\s+/g, "")
    );

    if (normalizedItems.includes(element)) {
        switch (element) {
            case normalizedItems[0]: // "jobs"
                return (
                    <div className="flex-1 flex flex-col px-[16px] bg-gray-900 min-h-screen">
                        <NavbarHori content={element} />
                        <main className="flex flex-col gap-[32px] p-4 flex-1">
                            <div className="">
                                {/* Replace DataTable with ResponsiveDataView */}
                                <ResponsiveDataView data={jobRecords} />
                            </div>
                        </main>
                    </div>
                );
            
            case normalizedItems[1]: // "re-registration"
                return (
                    <div className="flex-1 flex flex-col px-[16px] bg-gray-900 min-h-screen">
                        <NavbarHori content={element} />
                        <main className="flex flex-col gap-[32px] p-4 flex-1">
                            <div className="text-white text-xl">
                                Hello re-registration
                            </div>
                        </main>
                    </div>
                );
            
            default:
                redirect("/onduty/jobs");
                return null;
        }
    } else {
        redirect("/onduty/jobs");
        return null;
    }
}

// "use client"

// import * as React from "react"
// import { DataTable, DataCards, CleanGroupedDataCards, CleanGroupedDataTable } from "./index" 
// import { JobRecord2 } from "../lib/constant"

// interface ResponsiveGroupedDataViewProps {
//     data: JobRecord2[]
// }

// export function ResponsiveGroupedDataView({ data }: ResponsiveGroupedDataViewProps) {
//     const [isMobile, setIsMobile] = React.useState(false)

//     React.useEffect(() => {
//         const checkIsMobile = () => {
//             setIsMobile(window.innerWidth < 768) // md breakpoint
//         }
        
//         // Check on mount
//         checkIsMobile()
        
//         // Add event listener
//         window.addEventListener('resize', checkIsMobile)
        
//         // Cleanup
//         return () => window.removeEventListener('resize', checkIsMobile)
//     }, [])

//     // Prevent hydration mismatch by showing cards initially
//     const [mounted, setMounted] = React.useState(false)
//     React.useEffect(() => {
//         setMounted(true)
//     }, [])

//     if (!mounted) {
//         // Show cards on SSR to prevent hydration issues
//         return <CleanGroupedDataCards data={data} />
//     }

//     return (
//         <div className="w-full">
//             {/* Mobile: Cards */}
//             <div className={`${isMobile ? 'block' : 'hidden'}`}>
//                 <CleanGroupedDataCards data={data} />
//             </div>
            
//             {/* Desktop: Table */}
//             <div className={`${!isMobile ? 'block' : 'hidden'}`}>
//                 <CleanGroupedDataTable data={data} />
//             </div>
//         </div>
//     )
// }

// 1. Create responsive wrapper component
"use client"
import * as React from "react"
import { CleanGroupedDataTable, CleanGroupedDataCards } from "./index" 
import { JobRecord2 } from "@/lib/constant"

interface CleanResponsiveDataViewProps {
    data: JobRecord2[]
}

// CSS-only responsive approach (recommended)
export function CleanResponsiveDataView({ data }: CleanResponsiveDataViewProps) {
    return (
        <div className="w-full">
            {/* Mobile: Cards - Hidden on md and up */}
            <div className="block md:hidden">
                <CleanGroupedDataCards data={data} />
            </div>
            
            {/* Desktop: Table - Hidden below md */}
            <div className="hidden md:block">
                <CleanGroupedDataTable data={data} />
            </div>
        </div>
    )
}
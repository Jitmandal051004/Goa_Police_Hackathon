"use client"

import * as React from "react"
import { DataTable, DataCards } from "./index" 
import { JobRecord } from "../lib/constant"

interface ResponsiveDataViewProps {
    data: JobRecord[]
}

export function ResponsiveDataView({ data }: ResponsiveDataViewProps) {
    const [isMobile, setIsMobile] = React.useState(false)

    React.useEffect(() => {
        const checkIsMobile = () => {
            setIsMobile(window.innerWidth < 768) // md breakpoint
        }
        
        // Check on mount
        checkIsMobile()
        
        // Add event listener
        window.addEventListener('resize', checkIsMobile)
        
        // Cleanup
        return () => window.removeEventListener('resize', checkIsMobile)
    }, [])

    // Prevent hydration mismatch by showing cards initially
    const [mounted, setMounted] = React.useState(false)
    React.useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) {
        // Show cards on SSR to prevent hydration issues
        return <DataCards data={data} />
    }

    return (
        <div className="w-full">
            {/* Mobile: Cards */}
            <div className={`${isMobile ? 'block' : 'hidden'}`}>
                <DataCards data={data} />
            </div>
            
            {/* Desktop: Table */}
            <div className={`${!isMobile ? 'block' : 'hidden'}`}>
                <DataTable data={data} />
            </div>
        </div>
    )
}

// // Alternative: CSS-only responsive approach (simpler but less control)
// export function ResponsiveDataViewCSS({ data }: ResponsiveDataViewProps) {
//     return (
//         <div className="w-full">
//             {/* Mobile: Cards - Hidden on md and up */}
//             <div className="block md:hidden">
//                 <DataCards data={data} />
//             </div>
            
//             {/* Desktop: Table - Hidden below md */}
//             <div className="hidden md:block">
//                 <DataTable data={data} />
//             </div>
//         </div>
//     )
// }
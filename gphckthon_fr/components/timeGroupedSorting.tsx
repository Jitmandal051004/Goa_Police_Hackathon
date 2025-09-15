// Updated type definition (same as before)
import { JobRecord2 } from "@/lib/constant"
import React from "react"

// Updated time status categories (4 groups only)
export enum TimeStatus {
    ONGOING = 'ongoing',           // Currently in progress
    UPCOMING = 'upcoming',         // Future/scheduled
    COMPLETED = 'completed',       // Finished
}

// Function to determine time status (simplified)
export const getTimeStatus = (record: JobRecord2): TimeStatus => {
    const now = new Date()
    const checkinTime = record.checkin ? new Date(record.checkin) : null
    const checkoutTime = record.checkout ? new Date(record.checkout) : null
    
    // All jobs must have schedules, so we assume both times exist
    if (!checkinTime || !checkoutTime) {
        // Fallback: treat as upcoming if no valid times
        return TimeStatus.UPCOMING
    }
    
    if (now < checkinTime) {
        // Before check-in time
        return TimeStatus.UPCOMING
    } else if (now >= checkinTime && now <= checkoutTime) {
        // Between check-in and check-out time
        return TimeStatus.ONGOING
    } else {
        // After check-out time
        return TimeStatus.COMPLETED
    }
}

// Group labels and styling (updated order and styling)
export const timeStatusConfig = {
    [TimeStatus.ONGOING]: {
        label: 'Ongoing',
        priority: 1, // First priority
        bgColor: 'bg-green-900/20',
        borderColor: 'border-green-700',
        textColor: 'text-green-400',
        icon: '🔄'
    },
    [TimeStatus.UPCOMING]: {
        label: 'Upcoming',
        priority: 2, // Second priority  
        bgColor: 'bg-blue-900/20',
        borderColor: 'border-blue-700',
        textColor: 'text-blue-400',
        icon: '📅'
    },
    [TimeStatus.COMPLETED]: {
        label: 'Completed',
        priority: 3, // Third priority
        bgColor: 'bg-gray-900/20',
        borderColor: 'border-gray-700',
        textColor: 'text-gray-400',
        icon: '✅'
    }
}

// Enhanced data with time status
export const addTimeStatusToRecords = (records: JobRecord2[]) => {
    return records.map(record => ({
        ...record,
        timeStatus: getTimeStatus(record),
        timeStatusConfig: timeStatusConfig[getTimeStatus(record)]
    }))
}

// Custom sorting function that groups by time status first, then sorts within groups
import { SortingFn } from "@tanstack/react-table"

type EnhancedJobRecord = JobRecord2 & {
    timeStatus: TimeStatus
    timeStatusConfig: typeof timeStatusConfig[TimeStatus]
}

export const timeGroupedSortingFn: SortingFn<EnhancedJobRecord> = (rowA, rowB, columnId) => {
    const aRecord = rowA.original
    const bRecord = rowB.original
    
    // First priority: Group by time status (Ongoing -> Upcoming -> Completed)
    const aStatusPriority = timeStatusConfig[aRecord.timeStatus].priority
    const bStatusPriority = timeStatusConfig[bRecord.timeStatus].priority
    
    if (aStatusPriority !== bStatusPriority) {
        return aStatusPriority - bStatusPriority
    }
    
    // Second priority: Sort within groups based on the column being sorted
    switch (columnId) {
        case 'jobid':
            return jobIdSorting(rowA, rowB, columnId)
        case 'location':
            return locationSorting(rowA, rowB, columnId)
        case 'checkin':
        case 'checkout':
            return datetimeSorting(rowA, rowB, columnId)
        default:
            // Fallback to string comparison
            const aValue = String(rowA.getValue(columnId))
            const bValue = String(rowB.getValue(columnId))
            return aValue.localeCompare(bValue)
    }
}

// Helper sorting functions
const jobIdSorting: SortingFn<EnhancedJobRecord> = (rowA, rowB, columnId) => {
    const aValue = rowA.getValue(columnId) as string
    const bValue = rowB.getValue(columnId) as string
    
    const aMatch = aValue.match(/(\D+)(\d+)/)
    const bMatch = bValue.match(/(\D+)(\d+)/)
    
    if (aMatch && bMatch) {
        const [, aLetters, aNumbers] = aMatch
        const [, bLetters, bNumbers] = bMatch
        
        const letterCompare = aLetters.localeCompare(bLetters)
        if (letterCompare !== 0) return letterCompare
        
        return parseInt(aNumbers) - parseInt(bNumbers)
    }
    
    return aValue.localeCompare(bValue)
}

const locationSorting: SortingFn<EnhancedJobRecord> = (rowA, rowB, columnId) => {
    const aValue = (rowA.getValue(columnId) as string).toLowerCase()
    const bValue = (rowB.getValue(columnId) as string).toLowerCase()
    
    return aValue.localeCompare(bValue)
}

const datetimeSorting: SortingFn<EnhancedJobRecord> = (rowA, rowB, columnId) => {
    const aValue = rowA.getValue(columnId) as string
    const bValue = rowB.getValue(columnId) as string
    
    if (!aValue && !bValue) return 0
    if (!aValue) return 1
    if (!bValue) return -1
    
    const aDate = new Date(aValue).getTime()
    const bDate = new Date(bValue).getTime()
    
    return aDate - bDate
}

// Hook to group data by time status
export const useGroupedData = (data: JobRecord2[]) => {
    return React.useMemo(() => {
        const enhancedData = addTimeStatusToRecords(data)
        
        // Group by time status
        const grouped = enhancedData.reduce((acc, record) => {
            const status = record.timeStatus
            if (!acc[status]) {
                acc[status] = []
            }
            acc[status].push(record)
            return acc
        }, {} as Record<TimeStatus, EnhancedJobRecord[]>)
        
        // Sort groups by priority (Ongoing -> Upcoming -> Completed)
        const sortedGroups = Object.entries(grouped)
            .sort(([a], [b]) => {
                return timeStatusConfig[a as TimeStatus].priority - timeStatusConfig[b as TimeStatus].priority
            })
        
        return {
            enhancedData,
            grouped,
            sortedGroups,
            totalByStatus: Object.fromEntries(
                Object.entries(grouped).map(([status, records]) => [status, records.length])
            )
        }
    }, [data])
}
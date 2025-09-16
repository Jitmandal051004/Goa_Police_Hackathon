"use client"

import * as React from "react"
import { Search, MapPin, Clock, Calendar, LogIn, LogOut, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {  
    TimeStatus, 
    useGroupedData,
    timeStatusConfig 
} from "./timeGroupedSorting"
import { JobRecord2 } from "@/lib/constant"
import Link from "next/link"

// Enhanced type
type EnhancedJobRecord = JobRecord2 & {
    timeStatus: TimeStatus
    timeStatusConfig: typeof timeStatusConfig[TimeStatus]
}

// Helper function to format date/time
const formatDateTime = (dateString: string) => {
    if (!dateString) return "-"
    const date = new Date(dateString)
    const dateFormatted = date.toLocaleDateString("en-US", { 
        month: "short", 
        day: "numeric",
        year: "numeric"
    })
    const timeFormatted = date.toLocaleTimeString("en-US", { 
        hour: "numeric", 
        minute: "2-digit",
        hour12: true 
    })
    return { date: dateFormatted, time: timeFormatted }
}

// Individual job card component (updated)
interface JobCard2Props {
    record: EnhancedJobRecord
    onCheckIn: (jobId: string) => void
    onCheckOut: (jobId: string) => void
}

const JobCard2: React.FC<JobCard2Props> = ({ record, onCheckIn, onCheckOut }) => {
    const checkinFormatted = formatDateTime(record.checkin)
    const checkoutFormatted = formatDateTime(record.checkout)
    const config = record.timeStatusConfig

    const fetchData = async () => {
        const DID = localStorage.getItem("DID");
        console.log("DID from localStorage:", DID);

        // const resBackend = await fetch("/api/external/fetchJobs/", {
        //     method: "GET",
        //     headers: { 
        //         "Content-Type": "application/json",
        //         "DID": DID ? DID : "-1",
        //     },
        // });
        // if (!resBackend.ok) throw new Error(`Backend fetch jobs failed: ${resBackend.status}`);
        // const data = await resBackend.json();
        // console.log("Backend fetch jobs response:", data);
    }

    React.useEffect(() => {
        fetchData();
    }, []);
    
    return (
        <Card className={`${config.bgColor} ${config.borderColor} border-l-4 hover:bg-opacity-80 transition-all duration-200`}>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-lg">{config.icon}</span>
                        <div>
                            <span className="font-mono text-blue-400 font-semibold text-lg">
                                {record.jobid}
                            </span>
                            <div className={`text-xs font-medium ${config.textColor} mt-1`}>
                                {config.label}
                            </div>
                        </div>
                    </div>
                </div>
            </CardHeader>
            
            <CardContent className="pt-0 space-y-4">
                {/* Location */}
                <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <Link href={record.location_link} className="text-blue-400 underline hover:text-blue-300 capitalize " target="_blank" rel="noopener noreferrer">
                        {record.location}
                    </Link>
                </div>

                {/* Check-in/Check-out Times */}
                <div className="grid grid-cols-2 gap-4">
                    {/* Check-in */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-1 text-xs text-slate-400 uppercase tracking-wider">
                            <LogIn className="h-3 w-3" />
                            Check-in
                        </div>
                        {checkinFormatted !== "-" ? (
                            <div className="space-y-1">
                                <div className="text-sm font-medium text-slate-300">
                                    {checkinFormatted.time}
                                </div>
                                <div className="text-xs text-slate-500 flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {checkinFormatted.date}
                                </div>
                            </div>
                        ) : (
                            <span className="text-slate-500 text-sm">-</span>
                        )}
                        
                        {/* Check-in Status */}
                        <div className="mt-2">
                            {record.attendance_checkin_stat ? (
                                <Badge className="bg-emerald-900/50 text-emerald-400 border-emerald-800 text-xs">
                                    <Check className="h-3 w-3 mr-1" />
                                    Checked-in
                                </Badge>
                            ) : (
                                <Badge className="bg-red-900/50 text-red-400 border-red-800 text-xs">
                                    <X className="h-3 w-3 mr-1" />
                                    Pending
                                </Badge>
                            )}
                        </div>
                    </div>

                    {/* Check-out */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-1 text-xs text-slate-400 uppercase tracking-wider">
                            <LogOut className="h-3 w-3" />
                            Check-out
                        </div>
                        {checkoutFormatted !== "-" ? (
                            <div className="space-y-1">
                                <div className="text-sm font-medium text-slate-300">
                                    {checkoutFormatted.time}
                                </div>
                                <div className="text-xs text-slate-500 flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {checkoutFormatted.date}
                                </div>
                            </div>
                        ) : (
                            <span className="text-slate-500 text-sm">-</span>
                        )}
                        
                        {/* Check-out Status */}
                        <div className="mt-2">
                            {record.attendance_checkout_stat ? (
                                <Badge className="bg-blue-900/50 text-blue-400 border-blue-800 text-xs">
                                    <LogOut className="h-3 w-3 mr-1" />
                                    Checked-out
                                </Badge>
                            ) : (
                                <Badge className="bg-gray-900/50 text-gray-400 border-gray-800 text-xs">
                                    <Clock className="h-3 w-3 mr-1" />
                                    Pending
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>

                {/* Action Button */}
                <div className="pt-2 border-t border-slate-700">
                    {!record.attendance_checkin_stat ? (
                        <Button
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={() => onCheckIn(record.jobid)}
                        >
                            <LogIn className="h-4 w-4 mr-2" />
                            Check-in
                        </Button>
                    ) : !record.attendance_checkout_stat ? (
                        <Button
                            className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                            onClick={() => onCheckOut(record.jobid)}
                        >
                            <LogOut className="h-4 w-4 mr-2" />
                            Check-out
                        </Button>
                    ) : (
                        <div className="w-full text-center py-2">
                            <Badge className="bg-green-900/50 text-green-400 border-green-800">
                                ✅ Completed
                            </Badge>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}

interface CleanGroupedDataCardsProps {
    data: JobRecord2[]
}

export function CleanGroupedDataCards({ data }: CleanGroupedDataCardsProps) {
    const [searchTerm, setSearchTerm] = React.useState("")
    const { enhancedData, totalByStatus } = useGroupedData(data)

    // Filter data based on search
    const filteredData = React.useMemo(() => {
        if (!searchTerm) return enhancedData
        
        return enhancedData.filter(record => 
            record.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
            record.jobid.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [enhancedData, searchTerm])

    // Group filtered data by time status (Ongoing -> Upcoming -> Completed)
    const groupedFilteredData = React.useMemo(() => {
        const grouped = {
            [TimeStatus.ONGOING]: [] as EnhancedJobRecord[],
            [TimeStatus.UPCOMING]: [] as EnhancedJobRecord[],
            [TimeStatus.COMPLETED]: [] as EnhancedJobRecord[],
        }
        
        filteredData.forEach(record => {
            grouped[record.timeStatus].push(record)
        })
        
        // Sort within each group by job ID
        Object.values(grouped).forEach(group => {
            // group.sort((a, b) => a.jobid.localeCompare(b.jobid))
            group.sort((a, b) => {
            const aTime = new Date(a.checkin).getTime()
            const bTime = new Date(b.checkin).getTime()
            return aTime - bTime
        })
        })
        
        return grouped
    }, [filteredData])

    const handleCheckIn = (jobId: string) => {
        console.log("Check-in clicked for", jobId)
        // Add your check-in logic here
    }

    const handleCheckOut = (jobId: string) => {
        console.log("Check-out clicked for", jobId)
        // Add your check-out logic here
    }

    return (
        <div className="w-full space-y-6">
            {/* Status Summary - Only at the top */}
            <div className="grid grid-cols-3 gap-2">
                {[TimeStatus.ONGOING, TimeStatus.UPCOMING, TimeStatus.COMPLETED].map((status) => {
                    const config = timeStatusConfig[status]
                    const count = totalByStatus[status] || 0
                    return (
                        <div
                            key={status}
                            className={`flex flex-col items-center gap-2 p-3 rounded-lg ${config.bgColor} ${config.borderColor} border`}
                        >
                            <span className="text-lg">{config.icon}</span>
                            <div className="text-center">
                                <div className={`text-xs font-medium ${config.textColor}`}>
                                    {config.label}
                                </div>
                                <div className="text-lg font-bold text-white">
                                    {count}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                    placeholder="Search by location, job ID..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className="pl-10 h-12 border-slate-600 bg-slate-800 text-slate-200 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
            </div>

            {/* Results Summary */}
            <div className="text-slate-400 text-sm">
                {filteredData.length > 0 ? (
                    <>Showing {filteredData.length} of {enhancedData.length} jobs</>
                ) : (
                    "No jobs found"
                )}
            </div>

            {/* Grouped Cards - Clean sections without individual headers */}
            <div className="space-y-6">
                {/* Ongoing Jobs */}
                {groupedFilteredData[TimeStatus.ONGOING].length > 0 && (
                    <div className="space-y-3">
                        {groupedFilteredData[TimeStatus.ONGOING].map((record) => (
                            <JobCard2
                                key={record.id}
                                record={record}
                                onCheckIn={handleCheckIn}
                                onCheckOut={handleCheckOut}
                            />
                        ))}
                    </div>
                )}

                {/* Upcoming Jobs */}
                {groupedFilteredData[TimeStatus.UPCOMING].length > 0 && (
                    <div className="space-y-3">
                        {groupedFilteredData[TimeStatus.UPCOMING].map((record) => (
                            <JobCard2
                                key={record.id}
                                record={record}
                                onCheckIn={handleCheckIn}
                                onCheckOut={handleCheckOut}
                            />
                        ))}
                    </div>
                )}

                {/* Completed Jobs */}
                {groupedFilteredData[TimeStatus.COMPLETED].length > 0 && (
                    <div className="space-y-3">
                        {groupedFilteredData[TimeStatus.COMPLETED].map((record) => (
                            <JobCard2
                                key={record.id}
                                record={record}
                                onCheckIn={handleCheckIn}
                                onCheckOut={handleCheckOut}
                            />
                        ))}
                    </div>
                )}

                {/* No Results */}
                {filteredData.length === 0 && (
                    <Card className="bg-slate-800/30 border-slate-700">
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <Search className="h-12 w-12 text-slate-500 mb-4" />
                            <p className="text-slate-400 text-center">
                                No jobs found matching your search.
                            </p>
                            <p className="text-slate-500 text-sm text-center mt-1">
                                Try adjusting your search terms.
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    )
}
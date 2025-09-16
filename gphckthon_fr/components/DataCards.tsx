"use client"

import * as React from "react"
import {
    ColumnFiltersState,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
    VisibilityState,
} from "@tanstack/react-table"
import { 
    Check, 
    X, 
    LogIn, 
    LogOut,
    Search,
    MapPin,
    Calendar,
    Briefcase,
    ChevronLeft,
    ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// Use the same JobRecord type
import { JobRecord } from "../lib/constant"
import Link from "next/link"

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

interface JobCardProps {
    record: JobRecord
    onCheckIn: (jobId: string) => void
    onCheckOut: (jobId: string) => void
}

const JobCard: React.FC<JobCardProps> = ({ record, onCheckIn, onCheckOut }) => {
    const checkinFormatted = formatDateTime(record.checkin)
    const checkoutFormatted = formatDateTime(record.checkout)
    
    return (
        <Card className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-all duration-200">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-blue-400" />
                        <span className="font-mono text-blue-400 font-semibold">
                            {record.jobid}
                        </span>
                    </div>
                    <div className="font-medium">
                        {record.attendance ? (
                            <Badge className="bg-emerald-900/50 text-emerald-400 border-emerald-800 hover:bg-emerald-900/70">
                                <Check className="h-3 w-3 mr-1" />
                                Present
                            </Badge>
                        ) : (
                            <Badge className="bg-red-900/50 text-red-400 border-red-800 hover:bg-red-900/70">
                                <X className="h-3 w-3 mr-1" />
                                Absent
                            </Badge>
                        )}
                    </div>
                </div>
            </CardHeader>
            
            <CardContent className="pt-0">
                {/* Location */}
                <div className="flex items-center gap-2 mb-4">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-300">{record.location}</span>
                </div>

                {/* Check-in/Check-out Times */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                    {/* Check-in */}
                    <div className="space-y-1">
                        <Link href="/onduty/attendance">
                            <div
                                className="flex items-center gap-1 text-xs text-slate-400 hover:cursor-pointer uppercase tracking-wider">
                                <LogIn className="h-3 w-3"/>
                                Check-in
                            </div>
                        </Link>
                        {checkinFormatted !== "-" ? (
                            <div className="space-y-0.5">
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
                    </div>

                    {/* Check-out */}
                    <div className="space-y-1">
                        <div className="flex items-center gap-1 text-xs text-slate-400 uppercase tracking-wider">
                            <LogOut className="h-3 w-3" />
                            Check-out
                        </div>
                        {checkoutFormatted !== "-" ? (
                            <div className="space-y-0.5">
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
                    </div>
                </div>

                {/* Action Button */}
                <div className="pt-2 border-t border-slate-700">
                    {!record.attendance ? (
                        <Button
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200"
                            onClick={() => onCheckIn(record.jobid)}
                        >
                            <LogIn className="h-4 w-4 mr-2" />
                            Check-in
                        </Button>
                    ) : (
                        <Button
                            variant="outline"
                            className="w-full border-slate-600 text-slate-300 hover:bg-slate-700 transition-all duration-200"
                            onClick={() => onCheckOut(record.jobid)}
                        >
                            <LogOut className="h-4 w-4 mr-2" />
                            Check-out
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}

interface DataCardsProps {
    data: JobRecord[]
}

export function DataCards({ data }: DataCardsProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})

    // Create a simple table structure for filtering and pagination
    const table = useReactTable({
        data,
        columns: [
            { accessorKey: "jobid", header: "Job ID" },
            { accessorKey: "location", header: "Location" },
            { accessorKey: "attendance", header: "Attendance" },
        ],
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        initialState: {
            pagination: {
                pageSize: 6, // Show fewer items per page for mobile
            },
        },
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
    })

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
            {/* Search and Filter */}
            <div className="flex flex-col space-y-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search by location, job ID..."
                        value={(table.getColumn("location")?.getFilterValue() as string) ?? ""}
                        onChange={(event) => {
                            table.getColumn("location")?.setFilterValue(event.target.value)
                        }}
                        className="pl-10 h-12 border-slate-600 bg-slate-800 text-slate-200 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                </div>

                {/* Results Summary */}
                <div className="text-slate-400 text-sm">
                    {table.getFilteredRowModel().rows.length > 0 ? (
                        <>
                            Showing {table.getRowModel().rows.length} of{' '}
                            {table.getFilteredRowModel().rows.length} jobs
                        </>
                    ) : (
                        "No jobs found"
                    )}
                </div>
            </div>

            {/* Cards Grid */}
            {table.getRowModel().rows?.length ? (
                <div className="grid gap-4">
                    {table.getRowModel().rows.map((row) => (
                        <JobCard
                            key={row.id}
                            record={row.original}
                            onCheckIn={handleCheckIn}
                            onCheckOut={handleCheckOut}
                        />
                    ))}
                </div>
            ) : (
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

            {/* Mobile-Optimized Pagination */}
            {table.getPageCount() > 1 && (
                <div className="flex items-center justify-between py-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                    </Button>

                    <div className="flex items-center space-x-2">
                        <span className="text-slate-400 text-sm">
                            Page {table.getState().pagination.pageIndex + 1} of{' '}
                            {table.getPageCount()}
                        </span>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                </div>
            )}
        </div>
    )
}
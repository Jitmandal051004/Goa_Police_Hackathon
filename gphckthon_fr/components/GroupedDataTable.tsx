"use client"

import * as React from "react"
import {
    ColumnDef,
    ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
    VisibilityState,
} from "@tanstack/react-table"
import { 
    ArrowUpDown,
    Check, 
    X, 
    LogIn, 
    LogOut,
    Search,
    Clock,
    Calendar,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { 
    TimeStatus, 
    timeGroupedSortingFn, 
    useGroupedData,
    timeStatusConfig 
} from "./timeGroupedSorting"
import { JobRecord2 } from "@/lib/constant"
import Link from "next/link"
import { Router } from "next/router"

// Enhanced type with time status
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
        day: "numeric" 
    })
    const timeFormatted = date.toLocaleTimeString("en-US", { 
        hour: "numeric", 
        minute: "2-digit",
        hour12: true 
    })
    return { date: dateFormatted, time: timeFormatted }
}

// Clean columns without inline group summaries
export const cleanGroupedColumns: ColumnDef<EnhancedJobRecord>[] = [
    {
        accessorKey: "jobid",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="h-auto p-0 font-normal text-xs uppercase tracking-wider text-slate-400 hover:text-slate-300"
                >
                    Job ID
                    <ArrowUpDown className="ml-2 h-3 w-3" />
                </Button>
            )
        },
        cell: ({ row }) => {
            const jobId = row.getValue("jobid") as string;
            const config = row.original.timeStatusConfig;
            return (
                <div className="flex items-center gap-2">
                    <span className="text-sm">{config.icon}</span>
                    <span className="font-mono text-blue-400">
                        {jobId}
                    </span>
                </div>
            );
        },
        sortingFn: timeGroupedSortingFn,
    },
    { 
        accessorKey: "location", 
        header: ({ column }) => { 
            return ( 
                <Button 
                    variant="ghost" 
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} 
                    className="h-auto p-0 font-normal text-xs uppercase tracking-wider text-slate-400 hover:text-slate-300"
                > 
                    Location 
                    <ArrowUpDown className="ml-2 h-4 w-4" /> 
                </Button> 
            ) 
        }, 
        cell: ({ row }) => {
            const location = row.getValue("location") as string
            const locationLink = row.original.location_link as string
            console.log("Location link:", locationLink); // Debug log
            return locationLink ? (
                <Link href={locationLink} className="text-blue-400 underline hover:text-blue-300 capitalize " target="_blank" rel="noopener noreferrer">
                    {location}
                </Link>
            ) : (
            <span>{location}</span>
            )
        },
        sortingFn: timeGroupedSortingFn,
    },
    {
        accessorKey: "checkin",
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="h-auto p-0 font-normal text-xs uppercase tracking-wider text-slate-400 hover:text-slate-300"
            >
                Check-in
                <ArrowUpDown className="ml-2 h-3 w-3" />
            </Button>
        ),
        cell: ({ row }) => {
            const checkin = row.getValue("checkin") as string
            const formatted = formatDateTime(checkin)
            
            return (
                <div className="font-variant-numeric: tabular-nums">
                    {formatted !== "-" ? (
                        <div className="space-y-1">
                            <div className="text-sm text-slate-300 font-medium">
                                {formatted.time}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatted.date}
                            </div>
                        </div>
                    ) : (
                        <span className="text-slate-500">-</span>
                    )}
                </div>
            )
        },
        sortingFn: timeGroupedSortingFn,
    },
    {
        accessorKey: "checkout",
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="h-auto p-0 font-normal text-xs uppercase tracking-wider text-slate-400 hover:text-slate-300"
            >
                Check-out
                <ArrowUpDown className="ml-2 h-3 w-3" />
            </Button>
        ),
        cell: ({ row }) => {
            const checkout = row.getValue("checkout") as string
            const formatted = formatDateTime(checkout)
            
            return (
                <div className="font-variant-numeric: tabular-nums">
                    {formatted !== "-" ? (
                        <div className="space-y-1">
                            <div className="text-sm text-slate-300 font-medium">
                                {formatted.time}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatted.date}
                            </div>
                        </div>
                    ) : (
                        <span className="text-slate-500">-</span>
                    )}
                </div>
            )
        },
        sortingFn: timeGroupedSortingFn,
    },
    {
        accessorKey: "attendance_checkin_stat",
        header: () => (
            <div className="text-xs uppercase tracking-wider text-slate-400">
                Check-in Status
            </div>
        ),
        cell: ({ row }) => {
            const status = row.getValue("attendance_checkin_stat") as boolean
            return (
                <div className="font-medium">
                    {status ? (
                        <Badge className="bg-emerald-900/50 text-emerald-400 border-emerald-800">
                            <Check className="h-3 w-3 mr-1" />
                            Checked-in
                        </Badge>
                    ) : (
                        <Badge className="bg-red-900/50 text-red-400 border-red-800">
                            <X className="h-3 w-3 mr-1" />
                            Not Checked-in
                        </Badge>
                    )}
                </div>
            )
        },
    },
    {
        accessorKey: "attendance_checkout_stat",
        header: () => (
            <div className="text-xs uppercase tracking-wider text-slate-400">
                Check-out Status
            </div>
        ),
        cell: ({ row }) => {
            const status = row.getValue("attendance_checkout_stat") as boolean
            return (
                <div className="font-medium">
                    {status ? (
                        <Badge className="bg-blue-900/50 text-blue-400 border-blue-800">
                            <LogOut className="h-3 w-3 mr-1" />
                            Checked-out
                        </Badge>
                    ) : (
                        <Badge className="bg-gray-900/50 text-gray-400 border-gray-800">
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                        </Badge>
                    )}
                </div>
            )
        },
    },
    {
        id: "actions",
        header: () => (
            <div className="text-xs uppercase tracking-wider text-slate-400">
                Actions
            </div>
        ),
        cell: ({ row }) => {
            const record = row.original
            const checkinStatus = row.getValue("attendance_checkin_stat") as boolean
            const checkoutStatus = row.getValue("attendance_checkout_stat") as boolean
            
            return (
                <div className="flex gap-2">
                    {!checkinStatus ? (
                        <Link href={`/onduty/attendance?jobid=${record.jobid}`}>
                            <Button
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 h-8 rounded-md transition-all duration-200"
                                onClick={() => console.log("Check-in clicked for", record.jobid)}
                            >
                                <LogIn className="h-3 w-3 mr-1" />
                                Check-in
                            </Button>
                        </Link>
                    ) : !checkoutStatus ? (
                        <Button
                            size="sm"
                            className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 h-8 rounded-md transition-all duration-200"
                            onClick={() => console.log("Check-out clicked for", record.jobid)}
                        >
                            <LogOut className="h-3 w-3 mr-1" />
                            Check-out
                        </Button>
                    ) : (
                        <Badge className="bg-green-900/50 text-green-400 border-green-800">
                            ✅ Complete
                        </Badge>
                    )}
                </div>
            )
        },
    }
]

interface CleanGroupedDataTableProps {
    data: JobRecord2[]
}

export function CleanGroupedDataTable({ data }: CleanGroupedDataTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})
    
    const { enhancedData, totalByStatus } = useGroupedData(data)

    const table = useReactTable({
        data: enhancedData,
        columns: cleanGroupedColumns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        sortingFns: {
            timeGrouped: timeGroupedSortingFn,
        },
        initialState: {
            // sorting: [{ id: "actions", desc: false }], // Default sorting within groups
        },
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
    })

    return (
        <div className="w-full">
            {/* Status Summary - Only at the top */}
            <div className="flex flex-wrap gap-3 mb-6">
                {Object.entries(totalByStatus).map(([status, count]) => {
                    const config = timeStatusConfig[status as TimeStatus]
                    return (
                        <div
                            key={status}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg ${config.bgColor} ${config.borderColor} border`}
                        >
                            <span className="text-lg">{config.icon}</span>
                            <div>
                                <div className={`text-sm font-medium ${config.textColor}`}>
                                    {config.label}
                                </div>
                                <div className="text-xl font-bold text-white">
                                    {count as number}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Filter Input */}
            <div className="flex items-center py-4">
                <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search by location"
                        value={(table.getColumn("location")?.getFilterValue() as string) ?? ""}
                        onChange={(event) =>
                            table.getColumn("location")?.setFilterValue(event.target.value)
                        }
                        className="pl-10 h-10 border-slate-600 bg-slate-800 text-slate-200 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Clean Table - No inline group summaries */}
            <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900/50">
                <Table>
                    <TableHeader className="bg-slate-800/70">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="border-slate-700 hover:bg-transparent">
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id} className="h-12 px-6">
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row, index) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && "selected"}
                                    className={`border-slate-700 hover:bg-slate-800/50 transition-colors ${
                                        // Add subtle left border based on time status
                                        (() => {
                                            const config = row.original.timeStatusConfig;
                                            return `border-l-2 ${config.borderColor}`;
                                        })()
                                    }`}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="px-6 py-4">
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={cleanGroupedColumns.length}
                                    className="h-24 text-center text-slate-500"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between space-x-2 py-4">
                <div className="text-slate-400 text-sm">
                    Showing {table.getRowModel().rows.length} of {table.getFilteredRowModel().rows.length} entries
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                        Previous
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                        Next
                    </Button>
                </div>
            </div>
        </div>
    )
}
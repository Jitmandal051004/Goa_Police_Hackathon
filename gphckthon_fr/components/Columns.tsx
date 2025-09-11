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
    Copy, 
    MapPin, 
    Home, 
    Check, 
    X, 
    LogIn, 
    LogOut,
    Search,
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

// Define the shape of the data
export type JobRecord = {
    id: string
    jobid: string
    location: string
    checkin: string
    checkout: string
    attendance: boolean 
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

// Define the columns
export const columns: ColumnDef<JobRecord>[] = [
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
            return (
                <span className="font-mono text-blue-400">
                    {jobId}
                </span>
            );
        },
    },
    { 
        accessorKey: "location", 
        header: ({ column }) => { 
            return ( 
            <Button 
                variant="ghost" 
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} 
            > 
                Location 
                <ArrowUpDown className="ml-2 h-4 w-4" /> 
            </Button> ) }, cell: ({ row }) => <div>{row.getValue("location")}</div>, },
    {
        accessorKey: "checkin",
        header: () => (
            <div className="text-xs uppercase tracking-wider text-slate-400">
                Check-in
            </div>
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
                            <div className="text-xs text-slate-500">
                                {formatted.date}
                            </div>
                        </div>
                    ) : (
                        <span className="text-slate-500">-</span>
                    )}
                </div>
            )
        },
    },
    {
        accessorKey: "checkout",
        header: () => (
            <div className="text-xs uppercase tracking-wider text-slate-400">
                Check-out
            </div>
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
                            <div className="text-xs text-slate-500">
                                {formatted.date}
                            </div>
                        </div>
                    ) : (
                        <span className="text-slate-500">-</span>
                    )}
                </div>
            )
        },
    },
    {
        accessorKey: "attendance",
        header: () => (
            <div className="text-xs uppercase tracking-wider text-slate-400">
                Attendance
            </div>
        ),
        cell: ({ row }) => {
            const attendance = row.getValue("attendance") as boolean
            return (
                <div className="font-medium">
                    {attendance ? (
                        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-emerald-900/50 text-emerald-400 border border-emerald-800">
                            <Check className="h-3 w-3" />
                            Present
                        </div>
                    ) : (
                        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-900/50 text-red-400 border border-red-800">
                            <X className="h-3 w-3" />
                            Absent
                        </div>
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
            const record = row.original as JobRecord
            const attendance = row.getValue("attendance") as boolean
            
            return (
                <div className="flex gap-2">
                    {!attendance ? (
                        <Button
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 h-8 rounded-md transition-all duration-200 hover:brightness-110"
                            onClick={() => console.log("Check-in clicked for", record.jobid)}
                        >
                            <LogIn className="h-3 w-3 mr-1" />
                            Check-in
                        </Button>
                    ) : (
                        <Button
                            size="sm"
                            variant="outline"
                            className="border-slate-600 text-slate-300 hover:bg-slate-700 px-4 py-2 h-8 rounded-md transition-all duration-200"
                            onClick={() => console.log("Check-out clicked for", record.jobid)}
                        >
                            <LogOut className="h-3 w-3 mr-1" />
                            Check-out
                        </Button>
                    )}
                </div>
            )
        },
    }
]

interface DataTableProps {
    data: JobRecord[]
}

export function DataTable({ data }: DataTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})

    const table = useReactTable({
        data,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
    })

    return (
        <div className="w-full">
            {/* Enhanced Filter Input */}
            <div className="flex items-center py-4">
                <div className="relative max-w-sm ml-2">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search by location, job ID..."
                        value={(table.getColumn("location")?.getFilterValue() as string) ?? ""}
                        onChange={(event) =>
                            table.getColumn("location")?.setFilterValue(event.target.value)
                        }
                        className="pl-10 h-10 border-slate-600 bg-slate-800 text-slate-200 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Enhanced Table */}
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
                                    className={`min-h-14 border-slate-700 hover:bg-slate-800/50 transition-colors ${
                                        index % 2 === 1 ? 'bg-slate-900/30' : ''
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
                                    colSpan={columns.length}
                                    className="h-24 text-center text-slate-500"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Enhanced Pagination */}
            <div className="flex items-center justify-between space-x-2 py-4">
                <div className="text-slate-400 text-sm">
                    Showing {table.getRowModel().rows.length > 0 ? 
                        `${table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}-${Math.min(
                            (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                            table.getFilteredRowModel().rows.length
                        )}` : '0'
                    } of {table.getFilteredRowModel().rows.length} entries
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
                    <div className="flex items-center gap-1">
                        {Array.from({ length: table.getPageCount() }, (_, i) => i + 1)
                            .filter(page => {
                                const current = table.getState().pagination.pageIndex + 1
                                return page === 1 || page === table.getPageCount() || Math.abs(page - current) <= 1
                            })
                            .map((page, index, array) => (
                                <React.Fragment key={page}>
                                    {index > 0 && array[index - 1] !== page - 1 && (
                                        <span className="px-2 text-slate-500">...</span>
                                    )}
                                    <Button
                                        variant={table.getState().pagination.pageIndex + 1 === page ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => table.setPageIndex(page - 1)}
                                        className={`w-8 h-8 p-0 ${
                                            table.getState().pagination.pageIndex + 1 === page
                                                ? "bg-blue-600 text-white"
                                                : "border-slate-600 text-slate-300 hover:bg-slate-700"
                                        }`}
                                    >
                                        {page}
                                    </Button>
                                </React.Fragment>
                            ))}
                    </div>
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
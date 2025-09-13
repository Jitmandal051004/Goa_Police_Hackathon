export const dashboardShoItems = ["Dashboard", "Analytics", "Jobs", "Settings"];

export const dashboardUserItems = ["Jobs", "Re-Registraion"];

export const dashboardAdminItems = ["User Management", "System Settings", "Reports"];

export type JobRecord = {
    id: string
    jobid: string
    location: string
    checkin: string
    checkout: string
    attendance: boolean
}

export type JobRecord2 = {
    id: string
    jobid: string
    location: string
    checkin: string
    checkout: string
    attendance_checkin_stat: boolean
    attendance_checkout_stat: boolean
}

export const jobRecords: JobRecord[] = [
    {
        id: "728ed52f",
        jobid: "JOB001",
        location: "Downtown Office",
        checkin: "2024-09-10T09:00:00Z",
        checkout: "2024-09-10T17:30:00Z",
        attendance: true,
    },
    {
        id: "489e1d42",
        jobid: "JOB002",
        location: "Warehouse District",
        checkin: "2024-09-09T08:30:00Z",
        checkout: "2024-09-09T16:45:00Z",
        attendance: true,
    },
    {
        id: "a1b2c3d4",
        jobid: "JOB003",
        location: "Remote",
        checkin: "",
        checkout: "",
        attendance: false,
    },
    {
        id: "e5f6g7h8",
        jobid: "JOB001",
        location: "Downtown Office",
        checkin: "2024-09-08T09:15:00Z",
        checkout: "2024-09-08T17:00:00Z",
        attendance: true,
    },
    {
        id: "i9j0k1l2",
        jobid: "JOB004",
        location: "Client Site A",
        checkin: "2024-09-07T07:45:00Z",
        checkout: "2024-09-07T15:30:00Z",
        attendance: true,
    },
    {
        id: "m3n4o5p6",
        jobid: "JOB002",
        location: "Warehouse District",
        checkin: "",
        checkout: "",
        attendance: false,
    },
    {
        id: "q7r8s9t0",
        jobid: "JOB005",
        location: "Branch Office",
        checkin: "2024-09-06T09:30:00Z",
        checkout: "2024-09-06T18:15:00Z",
        attendance: true,
    },
    {
        id: "u1v2w3x4",
        jobid: "JOB003",
        location: "Remote",
        checkin: "2024-09-05T11:00:00Z",
        checkout: "2024-09-05T19:30:00Z",
        attendance: true,
    },
    {
        id: "y5z6a7b8",
        jobid: "JOB006",
        location: "Construction Site",
        checkin: "2024-09-04T06:00:00Z",
        checkout: "2024-09-04T14:00:00Z",
        attendance: true,
    },
    {
        id: "c9d0e1f2",
        jobid: "JOB004",
        location: "Client Site A",
        checkin: "2024-09-03T08:00:00Z",
        checkout: "",
        attendance: false,
    },
    {
        id: "g3h4i5j6",
        jobid: "JOB007",
        location: "Medical Center",
        checkin: "2024-09-02T12:00:00Z",
        checkout: "2024-09-02T20:00:00Z",
        attendance: true,
    },
    {
        id: "k7l8m9n0",
        jobid: "JOB001",
        location: "Downtown Office",
        checkin: "2024-09-01T09:45:00Z",
        checkout: "2024-09-01T17:45:00Z",
        attendance: true,
    },
    {
        id: "o1p2q3r4",
        jobid: "JOB008",
        location: "Retail Store",
        checkin: "2024-08-31T10:00:00Z",
        checkout: "2024-08-31T18:00:00Z",
        attendance: true,
    },
    {
        id: "s5t6u7v8",
        jobid: "JOB002",
        location: "Warehouse District",
        checkin: "",
        checkout: "",
        attendance: false,
    },
    {
        id: "w9x0y1z2",
        jobid: "JOB009",
        location: "Conference Center",
        checkin: "2024-08-30T08:00:00Z",
        checkout: "2024-08-30T16:30:00Z",
        attendance: true,
    }
]
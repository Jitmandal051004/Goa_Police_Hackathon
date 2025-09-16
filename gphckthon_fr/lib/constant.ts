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
    location_link: string
    checkin: string
    checkout: string
    attendance_checkin_stat: boolean
    attendance_checkout_stat: boolean
}

export const jobRecords: JobRecord2[] = [
    // Ongoing job (between check-in and check-out)
    {
        id: "1",
        jobid: "JOB001",
        location: "Main Office",
        location_link: "https://maps.example.com/main-office",
        checkin: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        checkout: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // 6 hours from now
        attendance_checkin_stat: true,
        attendance_checkout_stat: false,
    },
    // Upcoming job (future check-in)
    {
        id: "2", 
        jobid: "JOB002",
        location: "Remote Site A",
        location_link: "https://maps.example.com/remote-site-a",
        checkin: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
        checkout: new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString(), // 10 hours from now
        attendance_checkin_stat: false,
        attendance_checkout_stat: false,
    },
    // Completed job (past check-out)
    {
        id: "3",
        jobid: "JOB003", 
        location: "Warehouse B",
        location_link: "https://maps.example.com/warehouse-b",
        checkin: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(), // 10 hours ago
        checkout: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        attendance_checkin_stat: true,
        attendance_checkout_stat: true,
    },
    // More ongoing job
    {
        id: "4",
        jobid: "JOB004",
        location: "Downtown Office", 
        location_link: "https://maps.example.com/downtown-office",
        checkin: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
        checkout: new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString(), // 7 hours from now
        attendance_checkin_stat: true,
        attendance_checkout_stat: false,
    },
    // More upcoming job
    {
        id: "5",
        jobid: "JOB005",
        location: "Client Site C",
        location_link: "https://maps.example.com/client-site-c",
        checkin: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // 4 hours from now
        checkout: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // 12 hours from now
        attendance_checkin_stat: false,
        attendance_checkout_stat: false,
    },
    // Completed job (yesterday)
    {
        id: "6",
        jobid: "JOB006",
        location: "Construction Site",
        location_link: "https://maps.example.com/construction-site",
        checkin: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(), // 30 hours ago
        checkout: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(), // 22 hours ago
        attendance_checkin_stat: true,
        attendance_checkout_stat: true,
    },
    // Ongoing job (started 30 min ago, ends in 8 hours)
    {
        id: "7",
        jobid: "JOB007",
        location: "Medical Center",
        location_link: "https://maps.example.com/medical-center",
        checkin: new Date(Date.now() - 0.5 * 60 * 60 * 1000).toISOString(), // 30 min ago
        checkout: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(), // 8 hours from now
        attendance_checkin_stat: true,
        attendance_checkout_stat: false,
    },
    // Upcoming job (starts in 1 day)
    {
        id: "8",
        jobid: "JOB008",
        location: "Retail Store",
        location_link: "https://maps.example.com/retail-store",
        checkin: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 1 day from now
        checkout: new Date(Date.now() + 32 * 60 * 60 * 1000).toISOString(), // 1 day + 8 hours from now
        attendance_checkin_stat: false,
        attendance_checkout_stat: false,
    },
    // Completed job (earlier today)
    {
        id: "9",
        jobid: "JOB009",
        location: "Conference Center",
        location_link: "https://maps.example.com/conference-center",
        checkin: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
        checkout: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
        attendance_checkin_stat: true,
        attendance_checkout_stat: true,
    },
    // Ongoing job (started 10 min ago, ends in 2 hours)
    {
        id: "10",
        jobid: "JOB010",
        location: "Airport",
        location_link: "https://maps.example.com/airport",
        checkin: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // 10 min ago
        checkout: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
        attendance_checkin_stat: true,
        attendance_checkout_stat: false,
    },
];
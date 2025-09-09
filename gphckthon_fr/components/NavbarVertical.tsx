"use client";
import { useState } from 'react';

export const NavbarVertical = () => {
    const [ activeLink, setActiveLink ] = useState<string>("Dashboard");

    const handleLinkClick = (link: string) => {
        console.log("Clicked link:", link);
        setActiveLink(link);
    }

    return (
        <nav className="md:w-[20%] lg:w-[15%] md:h-screen w-full h-[64px] flex flex-col items-center justify-start gap-[30px] p-[16px]">
            <div className="w-full h-[15%] flex items-center justify-center my-[16px]">
                <h1 className='text-2xl font-extrabold text-white justify-center text-center my-[24px]'>Attendence<br/>System</h1>
            </div>
            <div className='w-[90%] flex justify-center md:justify-start md:grid md:grid-cols-1 gap-[16px]'>
                <a href="#" className={`text-lg font-bold text-gray-600 text-left px-[8px] py-[12px] rounded-md border-b border-transparent hover:bg-zinc-900 ${activeLink === "Dashboard" ? "bg-zinc-800 text-white" : ""}`} onClick={() => handleLinkClick("Dashboard")}>Dashboard</a>
                <a href="#about" className={`text-lg font-bold text-gray-600 text-left px-[8px] py-[12px] rounded-md border-b border-transparent hover:bg-zinc-900 ${activeLink === "Analytics" ? "bg-zinc-800 text-white" : ""}`} onClick={() => handleLinkClick("Analytics")}>Analytics</a>
                <a href="#services" className={`text-lg font-bold text-gray-600 text-left px-[8px] py-[12px] rounded-md border-b border-transparent hover:bg-zinc-900 ${activeLink === "Jobs" ? "bg-zinc-800 text-white" : ""}`} onClick={() => handleLinkClick("Jobs")}>Jobs</a>
                <a href="#contact" className={`text-lg font-bold text-gray-600 text-left px-[8px] py-[12px] rounded-md border-b border-transparent hover:bg-zinc-900 ${activeLink === "Settings" ? "bg-zinc-800 text-white" : ""}`} onClick={() => handleLinkClick("Settings")}>Settings</a>
            </div>
            <div className="w-[90%] h-full flex flex-col md:justify-end md:items-start gap-[16px] mb-7">
                <button className="text-md font-bold text-gray-300 px-[8px] py-[12px] rounded-md">
                    Log out
                </button>
            </div>
        </nav>
    )
}

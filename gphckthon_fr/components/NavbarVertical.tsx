"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavbarVerticalProps {
    dashboardItems: string[];
}

export const NavbarVertical = ({ dashboardItems }: NavbarVerticalProps) => {
    const pathname = usePathname();
    const activeLink = pathname.split('/').pop() || '';

    return (
        <nav className="md:w-[20%] lg:w-[15%] md:h-screen w-full h-[64px] flex flex-col items-center justify-start gap-[30px] p-[16px]">
            <div className="w-full h-[15%] flex items-center justify-center my-[16px] rounded-2xl bg-gradient-to-r from-blue-400 to-purple-600">
                <h1 className='text-2xl font-extrabold text-white justify-center text-center my-[24px]'>Attendence<br/>System</h1>
            </div>
            <div className='w-[90%] flex justify-center md:justify-start md:grid md:grid-cols-1 gap-[16px]'>
                {dashboardItems.map(item => (
                    <Link 
                        key={item} 
                        href={`/onduty/${item.toLowerCase()}`} 
                        className={`text-lg font-bold text-gray-600 text-left px-[8px] py-[12px] rounded-md border-b border-transparent hover:bg-zinc-900 ${activeLink === item.toLowerCase() ? "bg-zinc-800 text-white" : ""}`}>
                        {item}
                    </Link>
                ))}
            </div>
            <div className="w-[90%] h-full flex flex-col md:justify-end md:items-start gap-[16px] mb-7">
                <button className="text-md font-bold text-gray-300 px-[8px] py-[12px] rounded-md">
                    Log out
                </button>
            </div>
        </nav>
    )
}

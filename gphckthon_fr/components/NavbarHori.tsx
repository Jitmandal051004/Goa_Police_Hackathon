import React from 'react'

const NavbarHori = () => {
    return (
        <div className="w-full h-[15%] p-2 flex items-center justify-between px-[16px] my-[18px]">
            <div className="text-3xl text-white font-extrabold">Overview</div>
            <div className='flex items-center gap-4'>
                <button className="px-4 py-2 bg-blue-400 text-white rounded-md hover:bg-blue-500">N</button>
                <button className="px-4 py-2 bg-yellow-50 text-blue-400 rounded-md hover:bg-white">P</button>
            </div>
        </div>
    )
}

export default NavbarHori

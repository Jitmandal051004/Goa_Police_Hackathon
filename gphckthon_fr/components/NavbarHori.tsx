interface NavbarHoriProps {
    content: string;
}

export const NavbarHori = ( { content } : NavbarHoriProps ) => {
    return (
        <div className="w-full h-[15%] p-2 flex flex-col justify-center px-[16px]">
            {/* Title and subtitle */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="text-[28px] text-white font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>{content.toLocaleUpperCase()}</div>
                    <div className="text-base text-blue-200 font-normal mt-1">Manage employee attendance</div>
                </div>
                <div className='flex items-center gap-4'>
                    <button className="px-4 py-2 bg-blue-400 text-white rounded-md hover:bg-blue-500">N</button>
                    <button className="px-4 py-2 bg-yellow-50 text-blue-400 rounded-md hover:bg-white">P</button>
                </div>
            </div>
        </div>
    )
}

import Link from "next/dist/client/link";

export default function Home() {
    return (
        <div className="font-sans h-screen flex justify-center items-center">
            <div className="flex justify-center align-center h-[50%] items-center flex-col gap-3">
                <h1 className="text-4xl font-bold w-[50%] text-center">Welcome to the Attendance System</h1>
                <Link href="/sho">
                    <button className="mt-4 px-4 py-2 bg-blue-400 text-white rounded-md hover:bg-blue-500">
                        Get Started
                    </button>
                </Link>
            </div>
        </div>
    );
}

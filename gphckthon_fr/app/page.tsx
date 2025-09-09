import { NavbarHori, NavbarVertical } from "../components/index";

export default function Home() {
    return (
        <div className="font-sans min-h-screen">
            <div className="flex">
                <NavbarVertical />
                <div className="flex-1 flex flex-col p-[16px]">
                    <NavbarHori />
                    <main className="flex flex-col gap-[32px] p-4 flex-1">
                        {/* Your main content goes here */}
                    </main>
                    <footer className="flex gap-[24px] flex-wrap items-center justify-center p-4">
                        {/* Footer content */}
                    </footer>
                </div>
            </div>
        </div>
    );
}

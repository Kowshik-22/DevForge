import { Link } from "react-router-dom";

const Navbar = () => {
    return (
        <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#0B1120]/95 backdrop-blur">

            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

                {/* Logo */}
                <Link
                    to="/"
                    className="group flex items-center gap-3"
                >
                    {/* Logo Mark */}
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-orange-500/10 ring-1 ring-orange-500/20 transition group-hover:bg-orange-500/15">

                        <div className="h-3 w-3 rotate-45 rounded-[2px] bg-orange-500"></div>

                    </div>

                    {/* Logo Text */}
                    <span className="text-lg font-semibold tracking-tight text-white">
                        DevForge
                    </span>
                </Link>


                {/* Navigation */}
                <nav className="flex items-center gap-8">

                    <Link
                        to="/projects"
                        className="text-sm font-medium text-slate-400 transition-colors duration-200 hover:text-white"
                    >
                        Projects
                    </Link>

                    <Link
                        to="/login"
                        className="text-sm font-medium text-slate-400 transition-colors duration-200 hover:text-white"
                    >
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className="rounded-md bg-orange-500 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-orange-400"
                    >
                        Get Started
                    </Link>

                </nav>

            </div>

        </header>
    );
};

export default Navbar;
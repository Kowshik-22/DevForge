

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import socket from "../services/socket";

const DashboardSidebar = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const navigation = [
        { name: "Dashboard", path: "/dashboard" },
        { name: "Explore Projects", path: "/projects" },
        { name: "My Projects", path: "/my-projects" },
        { name: "My Teams", path: "/teams" },
        { name: "Tasks", path: "/tasks" },
        { name: "Messages", path: "/messages" },
        { name: "Profile", path: "/profile" },
        
    ];

    const handleLogout = () => {
        // Disconnect the previous account's real-time connection.
        socket.disconnect();
        socket.auth = {};

        // Clear authentication using your existing AuthContext.
        logout();

        navigate("/login", { replace: true });
    };

    return (
        <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-800 bg-[#0B1120]">
            {/* Logo */}
            <div className="border-b border-slate-800 px-6 py-6">
                <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-orange-500" />
                    <span className="text-xl font-semibold text-white">
                        DevForge
                    </span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-4 py-6">
                <div className="space-y-1">
                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `block rounded-md px-4 py-3 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-orange-500/10 text-orange-400"
                                        : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                                }`
                            }
                        >
                            {item.name}
                        </NavLink>
                    ))}
                </div>
            </nav>

            {/* Logout */}
            <div className="border-t border-slate-800 px-4 py-5">
                <button
                    onClick={handleLogout}
                    className="w-full rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-left text-sm font-medium text-red-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
                >
                    Logout
                </button>
            </div>

            {/* Footer */}
            <div className="border-t border-slate-800 px-6 py-5">
                <p className="text-xs text-slate-500">
                    DevForge
                </p>
                <p className="mt-1 text-xs text-slate-600">
                    Find. Build. Collaborate.
                </p>
            </div>
        </aside>
    );
};

export default DashboardSidebar;
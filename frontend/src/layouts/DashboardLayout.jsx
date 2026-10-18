import { Outlet } from "react-router-dom";

import DashboardSidebar from "../components/DashboardSidebar";

const DashboardLayout = () => {

    return (
        <div className="min-h-screen bg-[#0B1120]">

            {/* Permanent Sidebar */}

            <DashboardSidebar />

            {/* Changing Page Content */}

            <main className="ml-64 min-h-screen">

                <Outlet />

            </main>

        </div>
    );
};

export default DashboardLayout;
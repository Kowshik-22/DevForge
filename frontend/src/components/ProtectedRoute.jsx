import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {

    const {
        user,
        loading
    } = useAuth();

    // Authentication is still being checked
    if (loading) {

        return (
            <div className="flex min-h-screen items-center justify-center bg-[#0B1120] text-white">
                Loading...
            </div>
        );

    }

    // User is not authenticated
    if (!user) {

        return (
            <Navigate
                to="/login"
                replace
            />
        );

    }

    // User is authenticated
    return children;
};

export default ProtectedRoute;
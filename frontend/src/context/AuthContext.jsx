import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Get the currently logged-in user
    const fetchCurrentUser = async () => {

        const token = localStorage.getItem("token");

        // No token means user is logged out
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }

        try {

            const response = await api.get("/auth/me");

            setUser(response.data.user);

        } catch (error) {

            console.error(
                "Failed to fetch current user:",
                error
            );

            // Token is invalid or expired
            localStorage.removeItem("token");
            setUser(null);

        } finally {

            setLoading(false);

        }
    };

    // Logout
    const logout = () => {

        localStorage.removeItem("token");

        setUser(null);
    };

    // Check authentication when app starts
    useEffect(() => {

        fetchCurrentUser();

    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                fetchCurrentUser,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {

    return useContext(AuthContext);

};
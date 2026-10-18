import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyResetOTP from "./pages/VerifyResetOTP";
import ResetPassword from "./pages/ResetPassword";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

import CreateProject from "./pages/CreateProject";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import EditProject from "./pages/EditProject";
import JoinRequests from "./pages/JoinRequests";
import MyProjects from "./pages/MyProjects";
import MyTeams from "./pages/MyTeams";
import ProjectTasks from "./pages/ProjectTasks";
import Tasks from "./pages/Tasks";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";


const App = () => {

    return (
        <BrowserRouter>

            <Routes>

                {/* =========================
                    PUBLIC ROUTES
                ========================== */}

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/verify-email"
                    element={<VerifyEmail />}
                />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/verify-reset-otp"
                    element={<VerifyResetOTP />}
                />

                <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />


                {/* =========================
                    PROTECTED APPLICATION
                ========================== */}

                <Route
                    element={
                        <ProtectedRoute>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }
                >

                    {/* Dashboard */}

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />


                    {/* Projects */}

                    <Route
                        path="/projects"
                        element={<Projects />}
                    />

                    <Route
                        path="/projects/create"
                        element={<CreateProject />}
                    />

                    <Route
                        path="/projects/:projectId"
                        element={<ProjectDetails />}
                    />

                    <Route
                        path="/projects/:projectId/edit"
                        element={<EditProject />}
                    />

                    <Route
                        path="/projects/:projectId/join-requests"
                        element={<JoinRequests />}
                    />


                    {/* My Projects */}

                    <Route
                        path="/my-projects"
                        element={<MyProjects />}
                    />


                    {/* My Teams */}

                    <Route
                        path="/teams"
                        element={<MyTeams />}
                    />

                    <Route path="/projects/:projectId/tasks" element={<ProjectTasks />}/>

                    <Route path="/tasks" element={<Tasks />}/>

                    <Route path="/messages" element={<Messages />} />

                    <Route path="/profile" element={<Profile />} />

                </Route>

            </Routes>

        </BrowserRouter>
    );
};

export default App;
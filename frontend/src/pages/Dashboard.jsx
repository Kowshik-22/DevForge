
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";
import socket from "../services/socket";
import { useAuth } from "../context/AuthContext";

const getTaskArray = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.tasks)) return data.tasks;
    if (Array.isArray(data?.data?.tasks)) return data.data.tasks;
    if (Array.isArray(data?.data)) return data.data;

    return [];
};

const Dashboard = () => {
    const { user } = useAuth();

    const [projects, setProjects] = useState([]);
    const [taskStats, setTaskStats] = useState({
        total: 0,
        completed: 0,
        pending: 0,
    });

    const [loading, setLoading] = useState(true);
    const [tasksLoading, setTasksLoading] = useState(true);
    const [error, setError] = useState("");
    const [taskError, setTaskError] = useState("");

    // Connect to Socket.IO using the latest JWT token.
    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            console.warn(
                "JWT token not found. Socket connection skipped."
            );
            return;
        }

        socket.auth = { token };

        const handleConnect = () => {
            console.log("Connected to Socket.IO:", socket.id);
        };

        const handleConnectError = (err) => {
            console.error(
                "Socket.IO connection failed:",
                err.message
            );
        };

        socket.on("connect", handleConnect);
        socket.on("connect_error", handleConnectError);

        if (!socket.connected) {
            socket.connect();
        }

        return () => {
            socket.off("connect", handleConnect);
            socket.off("connect_error", handleConnectError);

            // Keep the shared socket connected for other pages.
        };
    }, []);

    // Fetch projects available to the logged-in user.
    useEffect(() => {
        let cancelled = false;

        const fetchProjects = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/projects");

                const data =
                    response.data?.projects ??
                    response.data?.data?.projects ??
                    response.data?.data ??
                    response.data;

                if (!cancelled) {
                    setProjects(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error(
                    "Failed to fetch dashboard projects:",
                    err
                );

                if (!cancelled) {
                    setError("Failed to load dashboard projects.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchProjects();

        return () => {
            cancelled = true;
        };
    }, []);

    // Projects created by the current user.
    const myProjects = projects.filter((project) => {
        const ownerId = project.owner?._id ?? project.owner;

        return (
            ownerId &&
            user?._id &&
            String(ownerId) === String(user._id)
        );
    });

    // Projects where the current user is a member.
    const myTeams = projects.filter((project) =>
        project.members?.some((member) => {
            const memberId = member?._id ?? member;

            return (
                memberId &&
                user?._id &&
                String(memberId) === String(user._id)
            );
        })
    );

    // Fetch tasks from each project the user belongs to.
    useEffect(() => {
        let cancelled = false;

        const fetchTaskStats = async () => {
            if (loading) return;

            if (myTeams.length === 0) {
                setTaskStats({
                    total: 0,
                    completed: 0,
                    pending: 0,
                });
                setTaskError("");
                setTasksLoading(false);
                return;
            }

            setTasksLoading(true);
            setTaskError("");

            try {
                const responses = await Promise.all(
                    myTeams.map((project) =>
                        api.get(`/projects/${project._id}/tasks`)
                    )
                );

                const allTasks = responses.flatMap((response) =>
                    getTaskArray(response.data)
                );

                // Count each task only once.
                const uniqueTasks = Array.from(
                    new Map(
                        allTasks
                            .filter((task) => task?._id)
                            .map((task) => [String(task._id), task])
                    ).values()
                );

                // Treat completed, complete, and done as finished.
                const completedTasks = uniqueTasks.filter((task) => {
                    const status = String(task.status ?? "")
                        .toLowerCase()
                        .replace(/[\s_-]/g, "");

                    return ["completed", "complete", "done"].includes(
                        status
                    );
                });

                if (!cancelled) {
                    setTaskStats({
                        total: uniqueTasks.length,
                        completed: completedTasks.length,
                        pending:
                            uniqueTasks.length - completedTasks.length,
                    });
                }
            } catch (err) {
                console.error(
                    "Failed to fetch dashboard tasks:",
                    err
                );

                if (!cancelled) {
                    setTaskError(
                        err.response?.data?.message ||
                        "Unable to load pending task count."
                    );
                }
            } finally {
                if (!cancelled) {
                    setTasksLoading(false);
                }
            }
        };

        fetchTaskStats();

        return () => {
            cancelled = true;
        };
    }, [projects, loading, user?._id]);

    // Only three overview cards are displayed.
    const overviewCards = [
        {
            title: "My Projects",
            value: loading ? "—" : myProjects.length,
            description: "Projects you created",
            href: "/projects",
        },
        {
            title: "My Teams",
            value: loading ? "—" : myTeams.length,
            description: "Projects you're part of",
            href: "/projects",
        },
        {
            title: "Pending Tasks",
            value: tasksLoading ? "—" : taskStats.pending,
            description: "Tasks not completed",
            href: "/tasks",
        },
    ];

    return (
        <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">

            {/* Dashboard Header */}
            <div className="mb-8">
                <p className="text-sm text-slate-500">
                    Dashboard
                </p>

                <h1 className="mt-2 text-3xl font-semibold text-white">
                    Welcome back, {user?.name || "Developer"} 👋
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                    Here's what's happening in your DevForge workspace.
                </p>
            </div>

            {/* Project Error */}
            {error && (
                <div
                    role="alert"
                    className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                >
                    {error}
                </div>
            )}

            {/* Task Error */}
            {taskError && (
                <div
                    role="alert"
                    className="mb-5 rounded-lg border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-300"
                >
                    {taskError}
                </div>
            )}

            {/* Overview Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {overviewCards.map((card) => (
                    <Link
                        key={card.title}
                        to={card.href}
                        className="group rounded-xl border border-slate-800 bg-[#111827] p-5 transition hover:border-orange-500/50 hover:bg-[#151d2d] focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                        <p className="text-sm text-slate-500 transition group-hover:text-orange-400">
                            {card.title}
                        </p>

                        <p className="mt-3 text-3xl font-semibold text-white">
                            {card.value}
                        </p>

                        <p className="mt-2 text-xs text-slate-500">
                            {card.description}
                        </p>

                        <p className="mt-4 text-xs font-medium text-orange-400 opacity-0 transition group-hover:opacity-100">
                            View details →
                        </p>
                    </Link>
                ))}
            </div>

            {/* My Projects */}
            <div className="mt-8 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-white">
                        My Projects
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Projects you're currently working on.
                    </p>
                </div>

                {loading ? (
                    <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-6">
                        <p className="text-sm text-slate-500">
                            Loading projects...
                        </p>
                    </div>
                ) : myTeams.length === 0 ? (
                    <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-6">
                        <p className="text-sm text-slate-400">
                            You are not part of any projects yet.
                        </p>

                        <p className="mt-2 text-xs text-slate-600">
                            Explore projects and find a team to join.
                        </p>

                        <Link
                            to="/projects"
                            className="mt-4 inline-block text-sm font-medium text-orange-400 hover:text-orange-300"
                        >
                            Explore Projects →
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {myTeams.slice(0, 5).map((project) => (
                            <Link
                                key={project._id}
                                to={`/projects/${project._id}`}
                                className="flex flex-col gap-3 rounded-lg border border-slate-800 bg-[#0B1120] px-5 py-4 transition hover:border-orange-500/40 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div>
                                    <h3 className="font-medium text-white">
                                        {project.title}
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {project.category}
                                    </p>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className="text-xs text-slate-500">
                                        {project.members?.length || 0}
                                        {" / "}
                                        {project.teamSize}
                                        {" members"}
                                    </span>

                                    <span className="rounded-md border border-slate-700 px-3 py-1 text-xs text-slate-400">
                                        {project.status}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="mt-8 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
                <h2 className="text-lg font-semibold text-white">
                    Quick Actions
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Get started with DevForge.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                        to="/projects"
                        className="rounded-md bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-orange-400"
                    >
                        Explore Projects
                    </Link>

                    <Link
                        to="/projects/create"
                        className="rounded-md border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-orange-500 hover:text-orange-400"
                    >
                        Create Project
                    </Link>

                    <Link
                        to="/tasks"
                        className="rounded-md border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-orange-500 hover:text-orange-400"
                    >
                        Open Tasks →
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

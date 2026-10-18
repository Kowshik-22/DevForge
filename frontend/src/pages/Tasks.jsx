import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const Tasks = () => {
    const { user } = useAuth();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchMyProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/projects"
            );

            const allProjects =
                response.data.projects || [];

            const userProjects =
                allProjects.filter(
                    (project) =>
                        project.members?.some(
                            (member) =>
                                member._id ===
                                user?._id
                        )
                );

            setProjects(userProjects);

        } catch (error) {
            console.error(
                "Failed to fetch projects:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load your projects."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?._id) {
            fetchMyProjects();
        }
    }, [user]);

    return (
        <div className="min-h-screen px-8 py-8">

            {/* Header */}
            <div className="mb-8">

                <p className="text-sm text-slate-500">
                    Workspace
                </p>

                <h1 className="mt-2 text-3xl font-semibold text-white">
                    Tasks
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                    Manage tasks across the projects
                    you're working on.
                </p>

            </div>


            {/* Error */}
            {error && (
                <div className="mb-6 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {error}
                </div>
            )}


            {/* Loading */}
            {loading ? (

                <div className="rounded-xl border border-slate-800 bg-[#111827] p-10 text-center">

                    <p className="text-sm text-slate-400">
                        Loading your projects...
                    </p>

                </div>

            ) : projects.length === 0 ? (

                /* Empty State */
                <div className="rounded-xl border border-slate-800 bg-[#111827] p-10 text-center">

                    <h2 className="text-lg font-medium text-slate-300">
                        No project tasks yet.
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Join a project or create one to
                        start managing tasks.
                    </p>

                    <Link
                        to="/projects"
                        className="mt-6 inline-block rounded-md bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-orange-400"
                    >
                        Explore Projects
                    </Link>

                </div>

            ) : (

                /* Project List */
                <div className="grid gap-5 md:grid-cols-2">

                    {projects.map((project) => (

                        <div
                            key={project._id}
                            className="rounded-xl border border-slate-800 bg-[#111827] p-6"
                        >

                            <div className="flex items-start justify-between gap-4">

                                <div>

                                    <h2 className="text-lg font-semibold text-white">
                                        {project.title}
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {project.category}
                                    </p>

                                </div>

                                <span className="rounded-md border border-slate-700 bg-[#0B1120] px-3 py-1 text-xs text-slate-400">
                                    {project.status}
                                </span>

                            </div>


                            <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-400">
                                {project.description}
                            </p>


                            <div className="mt-5 flex items-center justify-between">

                                <div>

                                    <p className="text-xs uppercase tracking-wide text-slate-600">
                                        Team
                                    </p>

                                    <p className="mt-1 text-sm text-slate-300">
                                        {project.members?.length ||
                                            0}
                                        {" / "}
                                        {project.teamSize}
                                    </p>

                                </div>


                                <Link
                                    to={`/projects/${project._id}/tasks`}
                                    className="rounded-md border border-orange-500/30 bg-orange-500/5 px-4 py-2 text-sm font-medium text-orange-400 transition hover:border-orange-500/50 hover:bg-orange-500/10"
                                >
                                    Open Tasks
                                </Link>

                            </div>

                        </div>

                    ))}

                </div>
            )}

        </div>
    );
};

export default Tasks;
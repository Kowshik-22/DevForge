import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";


const MyProjects = () => {

    const { user } = useAuth();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    useEffect(() => {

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
                            project.owner?._id === user?._id
                    );

                setProjects(userProjects);

            } catch (error) {

                console.error(
                    "Failed to fetch my projects:",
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

                <div className="mt-2 flex items-center justify-between">

                    <div>

                        <h1 className="text-3xl font-semibold text-white">
                            My Projects
                        </h1>

                        <p className="mt-2 text-sm text-slate-400">
                            Projects you created and manage.
                        </p>

                    </div>


                    <Link
                        to="/projects/create"
                        className="rounded-md bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-orange-400"
                    >
                        Create Project
                    </Link>

                </div>

            </div>


            {/* Error */}

            {error && (
                <div className="mb-6 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {error}
                </div>
            )}


            {/* Loading */}

            {loading ? (

                <div className="rounded-xl border border-slate-800 bg-[#111827] p-8 text-center">

                    <p className="text-sm text-slate-400">
                        Loading your projects...
                    </p>

                </div>

            ) : projects.length === 0 ? (

                /* Empty State */

                <div className="rounded-xl border border-slate-800 bg-[#111827] p-10 text-center">

                    <h2 className="text-lg font-medium text-slate-300">
                        You haven't created any projects yet.
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Create your first project and start
                        building your team.
                    </p>

                    <Link
                        to="/projects/create"
                        className="mt-6 inline-block rounded-md bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-orange-400"
                    >
                        Create Your First Project
                    </Link>

                </div>

            ) : (

                /* Projects */

                <div className="grid gap-5 lg:grid-cols-2">

                    {projects.map((project) => (

                        <div
                            key={project._id}
                            className="rounded-xl border border-slate-800 bg-[#111827] p-6 transition hover:border-slate-700"
                        >

                            {/* Header */}

                            <div className="flex items-start justify-between gap-4">

                                <div>

                                    <h2 className="text-xl font-semibold text-white">
                                        {project.title}
                                    </h2>

                                    <p className="mt-2 text-sm text-slate-400">
                                        {project.category}
                                    </p>

                                </div>


                                <span className="rounded-md border border-slate-700 bg-[#0B1120] px-3 py-1 text-xs text-slate-400">
                                    {project.status}
                                </span>

                            </div>


                            {/* Description */}

                            <p className="mt-5 line-clamp-2 text-sm leading-6 text-slate-400">
                                {project.description}
                            </p>


                            {/* Skills */}

                            {project.requiredSkills?.length > 0 && (

                                <div className="mt-5">

                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                        Required Skills
                                    </p>

                                    <div className="mt-2 flex flex-wrap gap-2">

                                        {project.requiredSkills.map(
                                            (skill, index) => (

                                                <span
                                                    key={index}
                                                    className="rounded-md border border-slate-700 bg-[#0B1120] px-2.5 py-1 text-xs text-slate-300"
                                                >
                                                    {skill}
                                                </span>

                                            )
                                        )}

                                    </div>

                                </div>

                            )}


                            {/* Footer */}

                            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-5">

                                <p className="text-xs text-slate-500">

                                    {project.members?.length || 0}
                                    {" / "}
                                    {project.teamSize}
                                    {" members"}

                                </p>


                                <Link
                                    to={`/projects/${project._id}`}
                                    className="text-sm font-medium text-orange-400 transition hover:text-orange-300"
                                >
                                    View Project →
                                </Link>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
};


export default MyProjects;
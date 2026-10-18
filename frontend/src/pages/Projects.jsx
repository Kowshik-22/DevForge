import { useEffect, useState } from "react";

import api from "../services/api";
import ProjectCard from "../components/ProjectCard";

const Projects = () => {

    const [projects, setProjects] = useState([]);

    const [search, setSearch] = useState("");

    const [category, setCategory] = useState("");

    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const fetchProjects = async () => {

        try {

            setLoading(true);
            setError("");

            const params = {};

            // Add search only if user entered something
            if (search.trim()) {
                params.search = search.trim();
            }

            // Add category only if selected
            if (category) {
                params.category = category;
            }

            // Add status only if selected
            if (status) {
                params.status = status;
            }

            const response = await api.get(
                "/projects",
                {
                    params
                }
            );

            setProjects(response.data.projects);

        } catch (error) {

            console.error(
                "Failed to fetch projects:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load projects."
            );

        } finally {

            setLoading(false);

        }
    };

    // Fetch projects whenever filters change
    useEffect(() => {

        fetchProjects();

    }, [search, category, status]);

    return (
        <div className="min-h-screen bg-[#0B1120] px-6 py-10 text-slate-100">

            <div className="mx-auto max-w-7xl">

                {/* Heading */}
                <div className="mb-8">

                    <h1 className="text-3xl font-semibold text-white">
                        Explore Projects
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Discover projects and find something worth building.
                    </p>

                </div>

                {/* Search & Filters */}
                <div className="mb-8 grid gap-4 md:grid-cols-3">

                    {/* Search */}
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                        }}
                        placeholder="Search projects..."
                        className="rounded-md border border-slate-700 bg-[#111827] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                    />

                    {/* Category */}
                    <select
                        value={category}
                        onChange={(e) => {
                            setCategory(e.target.value);
                        }}
                        className="rounded-md border border-slate-700 bg-[#111827] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                    >

                        <option value="">
                            All Categories
                        </option>

                        <option value="Web Development">
                            Web Development
                        </option>

                        <option value="AI/ML">
                            AI/ML
                        </option>

                        <option value="Mobile Development">
                            Mobile Development
                        </option>

                        <option value="Data Science">
                            Data Science
                        </option>

                        <option value="Cybersecurity">
                            Cybersecurity
                        </option>

                        <option value="Other">
                            Other
                        </option>

                    </select>

                    {/* Status */}
                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                        }}
                        className="rounded-md border border-slate-700 bg-[#111827] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                    >

                        <option value="">
                            All Status
                        </option>

                        <option value="recruiting">
                            Recruiting
                        </option>

                        <option value="in-progress">
                            In Progress
                        </option>

                        <option value="completed">
                            Completed
                        </option>

                    </select>

                </div>

                {/* Error */}
                {error && (
                    <div className="mb-6 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="py-10 text-center text-sm text-slate-400">
                        Loading projects...
                    </div>
                )}

                {/* No projects */}
                {!loading && !error && projects.length === 0 && (
                    <div className="rounded-xl border border-slate-800 bg-[#111827] p-10 text-center">

                        <h2 className="text-lg font-medium text-white">
                            No projects found
                        </h2>

                        <p className="mt-2 text-sm text-slate-400">
                            Try changing your search or filters.
                        </p>

                    </div>
                )}

                {/* Project Cards */}
                {!loading && projects.length > 0 && (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

                        {projects.map((project) => (

                            <ProjectCard
                                key={project._id}
                                project={project}
                            />

                        ))}

                    </div>
                )}

            </div>

        </div>
    );
};

export default Projects;
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

const CreateProject = () => {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        requiredSkills: "",
        teamSize: 1,
        category: "Web Development",
        githubUrl: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const projectData = {
                title: formData.title,
                description: formData.description,

                // Convert comma-separated skills
                // into an array
                requiredSkills: formData.requiredSkills
                    .split(",")
                    .map((skill) => skill.trim())
                    .filter((skill) => skill !== ""),

                teamSize: Number(formData.teamSize),

                category: formData.category,

                githubUrl: formData.githubUrl
            };

            await api.post(
                "/projects",
                projectData
            );

            // Project created successfully
            navigate("/dashboard");

        } catch (error) {

            console.error(
                "Create project error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to create project."
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="min-h-screen bg-[#0B1120] px-6 py-10 text-slate-100">

            <div className="mx-auto max-w-3xl">

                {/* Heading */}
                <div className="mb-8">

                    <h1 className="text-3xl font-semibold text-white">
                        Create a Project
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Build something meaningful with other developers.
                    </p>

                </div>

                {/* Form */}
                <div className="rounded-xl border border-slate-800 bg-[#111827] p-8">

                    {/* Error */}
                    {error && (
                        <div className="mb-6 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                            {error}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >

                        {/* Title */}
                        <div>

                            <label
                                htmlFor="title"
                                className="mb-2 block text-sm font-medium text-slate-300"
                            >
                                Project title
                            </label>

                            <input
                                id="title"
                                name="title"
                                type="text"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="e.g. DevForge"
                                required
                                className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                            />

                        </div>

                        {/* Description */}
                        <div>

                            <label
                                htmlFor="description"
                                className="mb-2 block text-sm font-medium text-slate-300"
                            >
                                Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe what you want to build..."
                                rows="5"
                                required
                                className="w-full resize-none rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                            />

                        </div>

                        {/* Skills */}
                        <div>

                            <label
                                htmlFor="requiredSkills"
                                className="mb-2 block text-sm font-medium text-slate-300"
                            >
                                Required skills
                            </label>

                            <input
                                id="requiredSkills"
                                name="requiredSkills"
                                type="text"
                                value={formData.requiredSkills}
                                onChange={handleChange}
                                placeholder="React, Node.js, MongoDB"
                                required
                                className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                            />

                            <p className="mt-2 text-xs text-slate-500">
                                Separate skills using commas.
                            </p>

                        </div>

                        {/* Team Size */}
                        <div>

                            <label
                                htmlFor="teamSize"
                                className="mb-2 block text-sm font-medium text-slate-300"
                            >
                                Team size
                            </label>

                            <input
                                id="teamSize"
                                name="teamSize"
                                type="number"
                                min="1"
                                value={formData.teamSize}
                                onChange={handleChange}
                                required
                                className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                            />

                        </div>

                        {/* Category */}
                        <div>

                            <label
                                htmlFor="category"
                                className="mb-2 block text-sm font-medium text-slate-300"
                            >
                                Category
                            </label>

                            <select
                                id="category"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                            >

                                <option>
                                    Web Development
                                </option>

                                <option>
                                    AI/ML
                                </option>

                                <option>
                                    Mobile Development
                                </option>

                                <option>
                                    Data Science
                                </option>

                                <option>
                                    Cybersecurity
                                </option>

                                <option>
                                    Other
                                </option>

                            </select>

                        </div>

                        {/* GitHub */}
                        <div>

                            <label
                                htmlFor="githubUrl"
                                className="mb-2 block text-sm font-medium text-slate-300"
                            >
                                GitHub repository
                            </label>

                            <input
                                id="githubUrl"
                                name="githubUrl"
                                type="url"
                                value={formData.githubUrl}
                                onChange={handleChange}
                                placeholder="https://github.com/username/project"
                                className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500"
                            />

                            <p className="mt-2 text-xs text-slate-500">
                                Optional.
                            </p>

                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-md bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading
                                ? "Creating project..."
                                : "Create project"}
                        </button>

                    </form>

                </div>

            </div>

        </div>
    );
};

export default CreateProject;
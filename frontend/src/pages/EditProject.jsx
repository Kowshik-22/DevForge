import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const EditProject = () => {

    const { projectId } = useParams();
    const navigate = useNavigate();

    const { user } = useAuth();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        requiredSkills: "",
        teamSize: 1,
        category: "Web Development",
        status: "recruiting",
        githubUrl: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const response = await api.get(
                    `/projects/${projectId}`
                );

                const project = response.data.project;

                // Check ownership
                if (project.owner?._id !== user?._id) {
                    setError(
                        "You are not authorized to edit this project."
                    );
                    return;
                }

                setFormData({
                    title: project.title,
                    description: project.description,
                    requiredSkills:
                        project.requiredSkills.join(", "),
                    teamSize: project.teamSize,
                    category: project.category,
                    status: project.status,
                    githubUrl: project.githubUrl || ""
                });

            } catch (error) {
                console.error(
                    "Failed to fetch project:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load project."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchProject();

    }, [projectId, user]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            const projectData = {
                title: formData.title,
                description: formData.description,

                requiredSkills: formData.requiredSkills
                    .split(",")
                    .map((skill) => skill.trim())
                    .filter((skill) => skill !== ""),

                teamSize: Number(formData.teamSize),

                category: formData.category,

                status: formData.status,

                githubUrl: formData.githubUrl
            };

            await api.put(
                `/projects/${projectId}`,
                projectData
            );

            navigate(`/projects/${projectId}`);

        } catch (error) {
            console.error(
                "Failed to update project:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to update project."
            );

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#0B1120] text-white">
                Loading project...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0B1120] px-6 py-10 text-slate-100">

            <div className="mx-auto max-w-3xl">

                <div className="mb-8">
                    <h1 className="text-3xl font-semibold text-white">
                        Edit Project
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Update your project details.
                    </p>
                </div>

                {error && (
                    <div className="mb-6 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {!error && (
                    <form
                        onSubmit={handleSubmit}
                        className="rounded-xl border border-slate-800 bg-[#111827] p-8"
                    >

                        <div className="space-y-6">

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Project Title
                                </label>

                                <input
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    rows="5"
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Required Skills
                                </label>

                                <input
                                    name="requiredSkills"
                                    value={formData.requiredSkills}
                                    onChange={handleChange}
                                    placeholder="React, Node.js, MongoDB"
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Team Size
                                </label>

                                <input
                                    name="teamSize"
                                    type="number"
                                    min="1"
                                    value={formData.teamSize}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Category
                                </label>

                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
                                >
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
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Status
                                </label>

                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
                                >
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

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    GitHub URL
                                </label>

                                <input
                                    name="githubUrl"
                                    type="url"
                                    value={formData.githubUrl}
                                    onChange={handleChange}
                                    placeholder="https://github.com/..."
                                    className="w-full rounded-md border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
                                />
                            </div>

                        </div>

                        <div className="mt-8 flex gap-3">

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        `/projects/${projectId}`
                                    )
                                }
                                className="rounded-md border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-md bg-orange-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving
                                    ? "Saving..."
                                    : "Save Changes"}
                            </button>

                        </div>

                    </form>
                )}

            </div>

        </div>
    );
};

export default EditProject;
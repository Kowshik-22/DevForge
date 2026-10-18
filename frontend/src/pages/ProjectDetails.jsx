import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

const ProjectDetails = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [requestStatus, setRequestStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [joining, setJoining] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const isValidObjectId = (id) =>
        typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);

    const getCurrentUserId = () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return null;

            const payload = JSON.parse(
                atob(
                    token
                        .split(".")[1]
                        .replace(/-/g, "+")
                        .replace(/_/g, "/")
                )
            );

            return payload.userId || payload.id || payload._id || null;
        } catch {
            return null;
        }
    };

    const currentUserId = getCurrentUserId();

    const loadProject = useCallback(async () => {
        if (!isValidObjectId(projectId)) {
            setProject(null);
            setError("Invalid project URL. Please open the project again.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await api.get(`/projects/${projectId}`);

            const projectData =
                response.data?.project ??
                response.data?.data ??
                response.data;

            if (!projectData?._id) {
                setProject(null);
                setError("Project not found.");
                return;
            }

            setProject(projectData);

            try {
                const statusResponse = await api.get(
                    `/projects/${projectId}/join-request/status`
                );

                setRequestStatus(statusResponse.data?.status ?? null);
            } catch (statusError) {
                console.error(
                    "Error loading join request status:",
                    statusError
                );
                setRequestStatus(null);
            }
        } catch (err) {
            console.error("Error loading project:", err);
            setProject(null);
            setError(
                err.response?.data?.message ||
                "Unable to load project details."
            );
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        loadProject();
    }, [loadProject]);

    // Determine the project owner.
    const ownerId =
        typeof project?.owner === "object"
            ? project.owner?._id
            : project?.owner;

    const members = project?.members || [];

    const isOwner =
        Boolean(currentUserId && ownerId) &&
        String(currentUserId) === String(ownerId);

    const isMember = members.some((member) => {
        const memberId =
            typeof member === "object" ? member?._id : member;

        return (
            currentUserId &&
            memberId &&
            String(currentUserId) === String(memberId)
        );
    });

    const teamSize = Number(project?.teamSize || 0);
    const isFull = teamSize > 0 && members.length >= teamSize;

    // Send a join request.
    const handleJoinRequest = async () => {
        if (!isValidObjectId(projectId)) {
            setError("Invalid project ID.");
            return;
        }

        setJoining(true);
        setError("");
        setSuccess("");

        try {
            const response = await api.post(
                `/projects/${projectId}/join`
            );

            setSuccess(
                response.data?.message ||
                "Join request submitted successfully."
            );

            setRequestStatus("pending");
        } catch (err) {
            console.error("Join request failed:", err);

            setError(
                err.response?.data?.message ||
                "Unable to send join request."
            );
        } finally {
            setJoining(false);
        }
    };

    // Open the custom delete confirmation modal.
    const openDeleteModal = () => {
        if (!isOwner || deleting) return;

        setDeleteError("");
        setShowDeleteModal(true);
    };

    // Delete the project after confirmation.
    const handleDeleteProject = async () => {
        if (!isOwner || deleting) return;

        setDeleting(true);
        setDeleteError("");

        try {
            await api.delete(`/projects/${projectId}`);

            setShowDeleteModal(false);
            navigate("/projects", { replace: true });
        } catch (err) {
            console.error("Failed to delete project:", err);

            setDeleteError(
                err.response?.data?.message ||
                "Failed to delete project. Please try again."
            );
        } finally {
            setDeleting(false);
        }
    };

    const closeDeleteModal = () => {
        if (deleting) return;

        setShowDeleteModal(false);
        setDeleteError("");
    };

    if (loading) {
        return (
            <div className="min-h-full bg-[#0b1120] p-6 text-slate-400">
                Loading project details...
            </div>
        );
    }

    if (!project) {
        return (
            <div className="min-h-full bg-[#0b1120] p-6">
                <div className="mx-auto max-w-4xl rounded-2xl border border-slate-800 bg-[#111827] p-8">
                    <p className="mb-5 text-red-400">
                        {error || "Project not found."}
                    </p>

                    <Link
                        to="/projects"
                        className="font-medium text-orange-500 transition hover:text-orange-400"
                    >
                        ← Back to Explore Projects
                    </Link>
                </div>
            </div>
        );
    }

    const skills = project.requiredSkills || project.skills || [];

    return (
        <div className="min-h-full bg-[#0b1120] px-4 py-6 text-slate-200 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">

                {/* Back navigation */}
                <button
                    onClick={() => navigate("/projects")}
                    className="mb-6 text-sm font-medium text-orange-500 transition hover:text-orange-400"
                >
                    ← Back to Projects
                </button>

                {/* Error and success messages */}
                {error && (
                    <div className="mb-5 rounded-xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-xl border border-orange-500/20 bg-orange-500/10 px-4 py-3 text-sm text-orange-300">
                        {success}
                    </div>
                )}

                {/* Main project card */}
                <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 shadow-xl sm:p-8">

                    {/* Project heading */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                            <div className="mb-3 flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />

                                <span className="text-xs font-semibold uppercase tracking-widest text-orange-400">
                                    DevForge Project
                                </span>
                            </div>

                            <h1 className="break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                {project.title}
                            </h1>

                            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-400 sm:text-base">
                                {project.description}
                            </p>
                        </div>

                        <span className="w-fit shrink-0 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold capitalize text-orange-400">
                            {project.status || "Open"}
                        </span>
                    </div>

                    {/* Project overview */}
                    <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4">
                            <p className="text-sm text-slate-500">
                                Category
                            </p>

                            <p className="mt-2 font-semibold text-slate-100">
                                {project.category || "Not specified"}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4">
                            <p className="text-sm text-slate-500">
                                Team members
                            </p>

                            <p className="mt-2 font-semibold text-slate-100">
                                {members.length}
                                {teamSize > 0 ? ` / ${teamSize}` : ""}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4">
                            <p className="text-sm text-slate-500">
                                Project owner
                            </p>

                            <p className="mt-2 font-semibold text-slate-100">
                                {typeof project.owner === "object"
                                    ? project.owner?.name || "Project owner"
                                    : "Project owner"}
                            </p>
                        </div>
                    </div>

                    {/* Required skills */}
                    <section className="mt-8">
                        <h2 className="text-lg font-semibold text-white">
                            Required Skills
                        </h2>

                        <div className="mt-3 flex flex-wrap gap-2">
                            {skills.length > 0 ? (
                                skills.map((skill, index) => (
                                    <span
                                        key={`${skill}-${index}`}
                                        className="rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-sm text-orange-300"
                                    >
                                        {skill}
                                    </span>
                                ))
                            ) : (
                                <p className="text-sm text-slate-500">
                                    No skills specified.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Team members */}
                    <section className="mt-8">
                        <h2 className="text-lg font-semibold text-white">
                            Team Members
                        </h2>

                        <div className="mt-3 space-y-2">
                            {members.length > 0 ? (
                                members.map((member, index) => {
                                    const memberName =
                                        typeof member === "object"
                                            ? member?.name ||
                                              member?.email ||
                                              "Team member"
                                            : `Team member ${index + 1}`;

                                    return (
                                        <div
                                            key={
                                                typeof member === "object"
                                                    ? member._id
                                                    : member
                                            }
                                            className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0b1120] px-4 py-3 transition hover:border-orange-500/30"
                                        >
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-orange-500/20 bg-orange-500/10 text-sm font-semibold text-orange-400">
                                                {memberName
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>

                                            <span className="text-sm font-medium text-slate-200">
                                                {memberName}
                                            </span>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="rounded-xl border border-slate-800 bg-[#0b1120] p-4 text-sm text-slate-500">
                                    No team members have joined yet.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* GitHub repository */}
                    {project.githubUrl && (
                        <div className="mt-6">
                            <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 text-sm font-medium text-orange-400 transition hover:text-orange-300"
                            >
                                View GitHub Repository
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    )}

                    {/* Action buttons */}
                    <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-800 pt-6">

                        {isOwner && (
                            <>
                                <Link
                                    to={`/projects/${projectId}/edit`}
                                    className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                                >
                                    Edit Project
                                </Link>

                                <button
                                    type="button"
                                    onClick={openDeleteModal}
                                    disabled={deleting}
                                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    Delete Project
                                </button>

                                <Link
                                    to={`/projects/${projectId}/join-requests`}
                                    className="rounded-lg border border-slate-700 bg-slate-800/50 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-orange-500/40 hover:bg-slate-800"
                                >
                                    Manage Join Requests
                                </Link>
                            </>
                        )}

                        {isMember && !isOwner && (
                            <Link
                                to={`/projects/${projectId}/tasks`}
                                className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                            >
                                View Project Tasks
                            </Link>
                        )}

                        {!isOwner && !isMember && (
                            <>
                                {requestStatus === "pending" ? (
                                    <button
                                        disabled
                                        className="cursor-not-allowed rounded-lg border border-orange-500/20 bg-orange-500/10 px-5 py-2.5 text-sm font-medium text-orange-300"
                                    >
                                        Request Pending
                                    </button>
                                ) : isFull ? (
                                    <button
                                        disabled
                                        className="cursor-not-allowed rounded-lg border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-medium text-slate-500"
                                    >
                                        Team Full
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleJoinRequest}
                                        disabled={joining}
                                        className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {joining
                                            ? "Sending Request..."
                                            : "Request to Join"}
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Custom Delete Confirmation Modal */}
            {showDeleteModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            closeDeleteModal();
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-project-title"
                        className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl sm:p-7"
                    >
                        {/* Warning icon */}
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 text-red-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v3m0 4h.01M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0Z"
                                />
                            </svg>
                        </div>

                        <h2
                            id="delete-project-title"
                            className="text-xl font-bold text-white"
                        >
                            Delete Project?
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-slate-400">
                            Are you sure you want to delete{" "}
                            <span className="font-semibold text-slate-200">
                                {project.title}
                            </span>
                            ?
                        </p>

                        <p className="mt-2 text-sm leading-6 text-slate-400">
                            This action cannot be undone. The project and
                            its associated tasks, join requests, and messages
                            will be removed.
                        </p>

                        {deleteError && (
                            <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
                                {deleteError}
                            </div>
                        )}

                        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleDeleteProject}
                                disabled={deleting}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {deleting && (
                                    <svg
                                        className="h-4 w-4 animate-spin"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
                                        />
                                    </svg>
                                )}

                                {deleting
                                    ? "Deleting..."
                                    : "Yes, Delete Project"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectDetails;
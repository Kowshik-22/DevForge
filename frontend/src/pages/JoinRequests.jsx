
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";

const JoinRequests = () => {
    const { projectId } = useParams();

    const [requests, setRequests] = useState([]);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Applicant profile state
    const [selectedProfile, setSelectedProfile] = useState(null);
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState("");

    const loadRequests = useCallback(async () => {
        if (!projectId || projectId === "undefined") {
            setError("Invalid project URL.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const [requestsResponse, projectResponse] = await Promise.all([
                api.get(`/projects/${projectId}/join-requests`),
                api.get(`/projects/${projectId}`),
            ]);

            const requestsData =
                requestsResponse.data?.requests ??
                requestsResponse.data?.joinRequests ??
                requestsResponse.data?.data ??
                requestsResponse.data;

            const projectData =
                projectResponse.data?.project ??
                projectResponse.data?.data ??
                projectResponse.data;

            setRequests(
                Array.isArray(requestsData) ? requestsData : []
            );

            setProject(projectData);
        } catch (err) {
            console.error("Error loading join requests:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load join requests."
            );
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    // Fetch an applicant's profile from the backend.
    const handleViewProfile = async (requestId) => {
        setSelectedProfile(null);
        setProfileError("");
        setProfileLoading(true);

        try {
            const response = await api.get(
                `/projects/${projectId}/join-requests/${requestId}/profile`
            );

            setSelectedProfile(response.data.profile);
        } catch (err) {
            console.error("Error loading applicant profile:", err);

            setProfileError(
                err.response?.data?.message ||
                "Unable to load this applicant's profile."
            );
        } finally {
            setProfileLoading(false);
        }
    };

    const closeProfile = () => {
        setSelectedProfile(null);
        setProfileError("");
        setProfileLoading(false);
    };

    const handleRequest = async (requestId, action) => {
        if (!projectId || !requestId) return;

        setProcessingId(requestId);
        setError("");
        setSuccess("");

        try {
            await api.put(
                `/projects/${projectId}/join-requests/${requestId}/${action}`
            );

            setSuccess(
                action === "accept"
                    ? "Join request accepted successfully."
                    : "Join request rejected successfully."
            );

            setRequests((previousRequests) =>
                previousRequests.filter(
                    (request) => request._id !== requestId
                )
            );

            try {
                const response = await api.get(
                    `/projects/${projectId}`
                );

                const projectData =
                    response.data?.project ??
                    response.data?.data ??
                    response.data;

                setProject(projectData);
            } catch (refreshError) {
                console.error(
                    "Unable to refresh project details:",
                    refreshError
                );
            }
        } catch (err) {
            console.error(`Error trying to ${action} request:`, err);

            setError(
                err.response?.data?.message ||
                `Unable to ${action} this join request.`
            );
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return (
            <div className="min-h-full bg-[#0b1120] px-6 py-8 text-slate-400">
                Loading join requests...
            </div>
        );
    }

    return (
        <div className="min-h-full bg-[#0b1120] px-4 py-8 text-slate-200 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl">
                <Link
                    to={`/projects/${projectId}`}
                    className="mb-6 inline-block text-sm font-medium text-orange-500 transition hover:text-orange-400"
                >
                    ← Back to Project
                </Link>

                <div className="mb-8">
                    <div className="mb-3 flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                        <span className="text-xs font-semibold uppercase tracking-widest text-orange-400">
                            DevForge
                        </span>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        Join Requests
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Review developers who want to join your project
                        {project?.title ? `, ${project.title}` : ""}.
                    </p>
                </div>

                {success && (
                    <div
                        role="status"
                        className="mb-5 rounded-lg border border-orange-500/20 bg-orange-500/10 px-4 py-3 text-sm text-orange-400"
                    >
                        {success}
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                    >
                        {error}
                    </div>
                )}

                {requests.length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-[#111827] px-6 py-10 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-orange-500/20 bg-orange-500/10">
                            <span className="text-xl text-orange-400">✓</span>
                        </div>

                        <h2 className="text-base font-semibold text-slate-200">
                            No pending requests
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            There are currently no developers waiting to
                            join this project.
                        </p>

                        <Link
                            to={`/projects/${projectId}`}
                            className="mt-5 inline-block text-sm font-medium text-orange-500 transition hover:text-orange-400"
                        >
                            View Project →
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {requests.map((request) => {
                            const user = request.user || {};
                            const name = user.name || "Unknown developer";
                            const initial = name.charAt(0).toUpperCase();
                            const skills = Array.isArray(user.skills)
                                ? user.skills
                                : [];
                            const isProcessing = processingId === request._id;

                            return (
                                <div
                                    key={request._id}
                                    className="rounded-xl border border-slate-800 bg-[#111827] p-5 transition hover:border-slate-700 sm:p-6"
                                >
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                        <div className="flex items-start gap-4">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-orange-500/20 bg-orange-500/10 text-lg font-semibold text-orange-400">
                                                {initial}
                                            </div>

                                            <div className="min-w-0">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleViewProfile(request._id)
                                                    }
                                                    className="break-words text-left text-base font-semibold text-white transition hover:text-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500 rounded-sm"
                                                >
                                                    {name}
                                                    <span className="ml-2 text-xs font-medium text-orange-400">
                                                        View Profile ↗
                                                    </span>
                                                </button>

                                                {user.email && (
                                                    <p className="mt-1 break-all text-sm text-slate-400">
                                                        {user.email}
                                                    </p>
                                                )}

                                                {user.bio && (
                                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-400">
                                                        {user.bio}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <span className="w-fit shrink-0 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs font-medium capitalize text-orange-400">
                                            Pending
                                        </span>
                                    </div>

                                    {skills.length > 0 && (
                                        <div className="mt-5">
                                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                Skills
                                            </p>

                                            <div className="flex flex-wrap gap-2">
                                                {skills.map((skill, index) => (
                                                    <span
                                                        key={`${skill}-${index}`}
                                                        className="rounded-md border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs text-slate-300"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {request.createdAt && (
                                        <p className="mt-4 text-xs text-slate-500">
                                            Requested on{" "}
                                            {new Date(
                                                request.createdAt
                                            ).toLocaleDateString()}
                                        </p>
                                    )}

                                    <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
                                        <button
                                            type="button"
                                            disabled={isProcessing}
                                            onClick={() =>
                                                handleRequest(request._id, "accept")
                                            }
                                            className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {isProcessing
                                                ? "Processing..."
                                                : "Accept Request"}
                                        </button>

                                        <button
                                            type="button"
                                            disabled={isProcessing}
                                            onClick={() =>
                                                handleRequest(request._id, "reject")
                                            }
                                            className="rounded-lg border border-slate-700 bg-slate-800/50 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Reject Request
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Applicant profile modal */}
            {(profileLoading || profileError || selectedProfile) && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
                    onClick={closeProfile}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="applicant-profile-title"
                        className="my-auto w-full max-w-lg rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl sm:p-8"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-6 flex items-start justify-between gap-4">
                            <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-orange-400">
                                    DevForge / Developer
                                </p>
                                <h2
                                    id="applicant-profile-title"
                                    className="text-2xl font-bold text-white"
                                >
                                    Applicant Profile
                                </h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    Review this developer before making a decision.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeProfile}
                                aria-label="Close profile"
                                className="rounded-lg px-3 py-1 text-2xl text-slate-400 transition hover:bg-slate-800 hover:text-white"
                            >
                                ×
                            </button>
                        </div>

                        {profileLoading && (
                            <p className="py-10 text-center text-sm text-slate-400">
                                Loading developer profile...
                            </p>
                        )}

                        {profileError && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                            >
                                {profileError}
                            </div>
                        )}

                        {selectedProfile && (
                            <>
                                <div className="flex items-center gap-4 rounded-xl border border-slate-700 bg-slate-900/60 p-4">
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-2xl font-bold text-orange-400">
                                        {(selectedProfile.name || "?")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="break-words text-lg font-semibold text-white">
                                            {selectedProfile.name || "Developer"}
                                        </h3>
                                        <p className="break-all text-sm text-slate-400">
                                            {selectedProfile.email || "No email available"}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <h3 className="mb-3 text-sm font-semibold text-white">
                                        Technical Skills
                                    </h3>

                                    {Array.isArray(selectedProfile.skills) &&
                                    selectedProfile.skills.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {selectedProfile.skills.map(
                                                (skill, index) => (
                                                    <span
                                                        key={`${skill}-${index}`}
                                                        className="rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-sm text-orange-300"
                                                    >
                                                        {skill}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-slate-500">
                                            No skills added yet.
                                        </p>
                                    )}
                                </div>


                                {selectedProfile.createdAt && (
                                    <p className="mt-5 text-xs text-slate-500">
                                        Member since{" "}
                                        {new Date(
                                            selectedProfile.createdAt
                                        ).toLocaleDateString()}
                                    </p>
                                )}

                                <div className="mt-7 flex justify-end border-t border-slate-800 pt-5">
                                    <button
                                        type="button"
                                        onClick={closeProfile}
                                        className="rounded-lg border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
                                    >
                                        Back to Requests
                                    </button>
                                </div>
                            </>
                        )}

                        {profileError && (
                            <div className="mt-5 flex justify-end">
                                <button
                                    type="button"
                                    onClick={closeProfile}
                                    className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                                >
                                    Close
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default JoinRequests;

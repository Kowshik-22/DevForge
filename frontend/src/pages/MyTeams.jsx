import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const MyTeams = () => {
    const { user } = useAuth();

    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);

    const [actionLoading, setActionLoading] =
        useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Confirmation modal state
    const [removeModal, setRemoveModal] = useState({
        open: false,
        projectId: null,
        memberId: null,
        memberName: ""
    });

    // Fetch user's teams
    const fetchMyTeams = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/projects");

            const allProjects =
                response.data.projects || [];

            const userTeams = allProjects.filter(
                (project) =>
                    project.members?.some(
                        (member) =>
                            member._id === user?._id
                    )
            );

            setTeams(userTeams);

        } catch (error) {
            console.error(
                "Failed to fetch my teams:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load your teams."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?._id) {
            fetchMyTeams();
        }
    }, [user]);

    // Leave project
    const handleLeaveProject = async (projectId) => {

        const confirmed = window.confirm(
            "Are you sure you want to leave this project?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionLoading(projectId);
            setError("");
            setSuccess("");

            await api.delete(
                `/projects/${projectId}/leave`
            );

            setTeams((currentTeams) =>
                currentTeams.filter(
                    (team) =>
                        team._id !== projectId
                )
            );

            setSuccess(
                "You have left the project successfully."
            );

        } catch (error) {
            console.error(
                "Leave project error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to leave the project."
            );

        } finally {
            setActionLoading(null);
        }
    };

    // Open remove confirmation modal
    const openRemoveModal = (
        projectId,
        memberId,
        memberName
    ) => {
        setRemoveModal({
            open: true,
            projectId,
            memberId,
            memberName
        });
    };

    // Close remove confirmation modal
    const closeRemoveModal = () => {
        if (actionLoading) {
            return;
        }

        setRemoveModal({
            open: false,
            projectId: null,
            memberId: null,
            memberName: ""
        });
    };

    // Remove member
    const handleRemoveMember = async () => {

        const {
            projectId,
            memberId
        } = removeModal;

        if (!projectId || !memberId) {
            return;
        }

        try {
            setActionLoading(memberId);
            setError("");
            setSuccess("");

            await api.delete(
                `/projects/${projectId}/members/${memberId}`
            );

            // Update team locally
            setTeams((currentTeams) =>
                currentTeams.map((team) => {

                    if (team._id !== projectId) {
                        return team;
                    }

                    return {
                        ...team,
                        members:
                            team.members.filter(
                                (member) =>
                                    member._id !==
                                    memberId
                            )
                    };
                })
            );

            setSuccess(
                `${removeModal.memberName} was removed from the project.`
            );

            // Close modal
            setRemoveModal({
                open: false,
                projectId: null,
                memberId: null,
                memberName: ""
            });

        } catch (error) {

            console.error(
                "Remove member error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to remove member."
            );

        } finally {
            setActionLoading(null);
        }
    };

    return (
        <div className="min-h-screen px-8 py-8">

            {/* Page Header */}
            <div className="mb-8">

                <p className="text-sm text-slate-500">
                    Workspace
                </p>

                <h1 className="mt-2 text-3xl font-semibold text-white">
                    My Teams
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                    Projects and teams you're currently
                    collaborating with.
                </p>

            </div>


            {/* Error */}
            {error && (
                <div className="mb-6 rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {error}
                </div>
            )}


            {/* Success */}
            {success && (
                <div className="mb-6 rounded-md border border-orange-500/20 bg-orange-500/10 px-4 py-3 text-sm text-orange-400">
                    {success}
                </div>
            )}


            {/* Loading */}
            {loading ? (

                <div className="rounded-xl border border-slate-800 bg-[#111827] p-8 text-center">

                    <p className="text-sm text-slate-400">
                        Loading your teams...
                    </p>

                </div>

            ) : teams.length === 0 ? (

                /* Empty State */
                <div className="rounded-xl border border-slate-800 bg-[#111827] p-10 text-center">

                    <h2 className="text-lg font-medium text-slate-300">
                        You are not part of any teams yet.
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Explore projects and find a team to
                        collaborate with.
                    </p>

                    <Link
                        to="/projects"
                        className="mt-6 inline-block rounded-md bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-orange-400"
                    >
                        Explore Projects
                    </Link>

                </div>

            ) : (

                /* Teams */
                <div className="space-y-5">

                    {teams.map((team) => {

                        const isOwner =
                            team.owner?._id ===
                            user?._id;

                        const isProcessing =
                            actionLoading ===
                            team._id;

                        return (
                            <div
                                key={team._id}
                                className="rounded-xl border border-slate-800 bg-[#111827] p-6"
                            >

                                {/* Team Header */}
                                <div className="flex items-start justify-between gap-4">

                                    <div>

                                        <h2 className="text-xl font-semibold text-white">
                                            {team.title}
                                        </h2>

                                        <p className="mt-2 text-sm text-slate-400">
                                            {team.category}
                                        </p>

                                    </div>

                                    <span className="rounded-md border border-slate-700 bg-[#0B1120] px-3 py-1 text-xs text-slate-400">
                                        {team.status}
                                    </span>

                                </div>


                                {/* Description */}
                                <p className="mt-5 text-sm leading-6 text-slate-400">
                                    {team.description}
                                </p>


                                {/* Team Information */}
                                <div className="mt-6 grid gap-4 md:grid-cols-2">

                                    {/* Team Size */}
                                    <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">

                                        <p className="text-xs uppercase tracking-wide text-slate-500">
                                            Team Size
                                        </p>

                                        <p className="mt-2 text-lg font-medium text-white">
                                            {team.members?.length || 0}
                                            {" / "}
                                            {team.teamSize}
                                        </p>

                                    </div>


                                    {/* Project Owner */}
                                    <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">

                                        <p className="text-xs uppercase tracking-wide text-slate-500">
                                            Project Owner
                                        </p>

                                        <p className="mt-2 text-lg font-medium text-white">
                                            {team.owner?.name}
                                        </p>

                                    </div>

                                </div>


                                {/* Team Members */}
                                <div className="mt-6">

                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                        Team Members
                                    </p>


                                    <div className="mt-3 space-y-2">

                                        {team.members?.map(
                                            (member) => {

                                                const isMemberOwner =
                                                    member._id ===
                                                    team.owner?._id;

                                                const isRemoving =
                                                    actionLoading ===
                                                    member._id;

                                                return (
                                                    <div
                                                        key={
                                                            member._id
                                                        }
                                                        className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1120] px-4 py-3"
                                                    >

                                                        {/* Member Info */}
                                                        <div>

                                                            <p className="text-sm font-medium text-white">
                                                                {
                                                                    member.name
                                                                }
                                                            </p>

                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {
                                                                    member.email
                                                                }
                                                            </p>

                                                        </div>


                                                        {/* Member Actions */}
                                                        <div className="flex items-center gap-3">

                                                            {isMemberOwner ? (

                                                                <span className="rounded-md border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs text-orange-400">
                                                                    Owner
                                                                </span>

                                                            ) : (

                                                                isOwner && (
                                                                    <button
                                                                        onClick={() =>
                                                                            openRemoveModal(
                                                                                team._id,
                                                                                member._id,
                                                                                member.name
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            isRemoving
                                                                        }
                                                                        className="rounded-md border border-red-500/30 bg-red-500/5 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                                                                    >
                                                                        {isRemoving
                                                                            ? "Removing..."
                                                                            : "Remove"}
                                                                    </button>
                                                                )

                                                            )}

                                                        </div>

                                                    </div>
                                                );
                                            }
                                        )}

                                    </div>

                                </div>


                                {/* Bottom Actions */}
                                <div className="mt-6 flex justify-end gap-3 border-t border-slate-800 pt-5">

                                    {/* View Project */}
                                    <Link
                                        to={`/projects/${team._id}`}
                                        className="rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-orange-500 hover:text-orange-400"
                                    >
                                        View Project
                                    </Link>


                                    {/* Leave Project */}
                                    {!isOwner && (
                                        <button
                                            onClick={() =>
                                                handleLeaveProject(
                                                    team._id
                                                )
                                            }
                                            disabled={
                                                isProcessing
                                            }
                                            className="rounded-md border border-red-500/30 bg-red-500/5 px-4 py-2 text-sm font-medium text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {isProcessing
                                                ? "Leaving..."
                                                : "Leave Project"}
                                        </button>
                                    )}

                                </div>

                            </div>
                        );
                    })}

                </div>
            )}


            {/* REMOVE MEMBER CONFIRMATION MODAL */}
            {removeModal.open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">

                    <div className="w-full max-w-md rounded-xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">

                        {/* Modal Header */}
                        <div className="flex items-start justify-between">

                            <div>

                                <h2 className="text-lg font-semibold text-white">
                                    Remove Member
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Team management
                                </p>

                            </div>

                            <button
                                onClick={closeRemoveModal}
                                disabled={actionLoading !== null}
                                className="text-xl text-slate-500 transition hover:text-white disabled:cursor-not-allowed"
                            >
                                ×
                            </button>

                        </div>


                        {/* Modal Content */}
                        <div className="mt-6">

                            <p className="text-sm leading-6 text-slate-300">
                                Are you sure you want to remove{" "}
                                <span className="font-semibold text-white">
                                    {removeModal.memberName}
                                </span>{" "}
                                from this project?
                            </p>

                            <p className="mt-2 text-xs leading-5 text-slate-500">
                                This member will no longer be part of
                                the project team.
                            </p>

                        </div>


                        {/* Modal Actions */}
                        <div className="mt-6 flex justify-end gap-3">

                            <button
                                onClick={closeRemoveModal}
                                disabled={
                                    actionLoading !== null
                                }
                                className="rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleRemoveMember}
                                disabled={
                                    actionLoading !== null
                                }
                                className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition hover:border-red-500/50 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {actionLoading
                                    ? "Removing..."
                                    : "Remove Member"}
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
};

export default MyTeams;
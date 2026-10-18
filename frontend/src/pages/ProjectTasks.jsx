import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const ProjectTasks = () => {
    const { projectId } = useParams();
    const { user } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [project, setProject] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [updatingTask, setUpdatingTask] =
        useState(null);

    const [creatingTask, setCreatingTask] =
        useState(false);

    const [showCreateModal, setShowCreateModal] =
        useState(false);

    const [showEditModal, setShowEditModal] =
        useState(false);

    const [editingTask, setEditingTask] =
        useState(null);

    const [showDeleteModal, setShowDeleteModal] =
        useState(false);

    const [deletingTask, setDeletingTask] =
        useState(null);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        assignedTo: "",
        priority: "medium",
        dueDate: ""
    });

    // Fetch project
    const fetchProject = async () => {
        try {
            const response = await api.get(
                `/projects/${projectId}`
            );

            setProject(response.data.project);

        } catch (error) {
            console.error(
                "Failed to fetch project:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load project."
            );
        }
    };

    // Fetch tasks
    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/projects/${projectId}/tasks`
            );

            setTasks(
                response.data.tasks || []
            );

        } catch (error) {
            console.error(
                "Failed to fetch tasks:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load project tasks."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProject();
        fetchTasks();
    }, [projectId]);

    // Handle form input
    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value
        }));
    };

    // Create task
    const handleCreateTask = async (event) => {
        event.preventDefault();

        if (!formData.title.trim()) {
            setError("Task title is required.");
            return;
        }

        try {
            setCreatingTask(true);
            setError("");
            setSuccess("");

            const response = await api.post(
                `/projects/${projectId}/tasks`,
                {
                    title: formData.title,
                    description:
                        formData.description,
                    assignedTo:
                        formData.assignedTo || null,
                    priority:
                        formData.priority,
                    dueDate:
                        formData.dueDate || null
                }
            );

            const newTask =
                response.data.task;

            setTasks((currentTasks) => [
                newTask,
                ...currentTasks
            ]);

            setFormData({
                title: "",
                description: "",
                assignedTo: "",
                priority: "medium",
                dueDate: ""
            });

            setShowCreateModal(false);

            setSuccess(
                "Task created successfully."
            );

        } catch (error) {
            console.error(
                "Create task error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to create task."
            );

        } finally {
            setCreatingTask(false);
        }
    };

    // Change task status
    const handleStatusChange = async (
        taskId,
        status
    ) => {
        try {
            setUpdatingTask(taskId);
            setError("");
            setSuccess("");

            const response = await api.put(
                `/tasks/${taskId}/status`,
                {
                    status
                }
            );

            const updatedTask =
                response.data.task;

            setTasks((currentTasks) =>
                currentTasks.map((task) =>
                    task._id === taskId
                        ? updatedTask
                        : task
                )
            );

            setSuccess(
                "Task status updated successfully."
            );

        } catch (error) {
            console.error(
                "Failed to update task status:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to update task status."
            );

        } finally {
            setUpdatingTask(null);
        }
    };

    // Open edit modal
    const openEditModal = (task) => {
        setEditingTask(task);

        setFormData({
            title: task.title || "",
            description:
                task.description || "",
            assignedTo:
                task.assignedTo?._id || "",
            priority:
                task.priority || "medium",
            dueDate: task.dueDate
                ? task.dueDate.split("T")[0]
                : ""
        });

        setError("");
        setShowEditModal(true);
    };

    // Update task
    const handleUpdateTask = async (event) => {
        event.preventDefault();

        if (!editingTask) {
            return;
        }

        if (!formData.title.trim()) {
            setError("Task title is required.");
            return;
        }

        try {
            setUpdatingTask(editingTask._id);
            setError("");
            setSuccess("");

            const response = await api.put(
                `/tasks/${editingTask._id}`,
                {
                    title: formData.title,
                    description:
                        formData.description,
                    assignedTo:
                        formData.assignedTo || null,
                    priority:
                        formData.priority,
                    dueDate:
                        formData.dueDate || null
                }
            );

            const updatedTask =
                response.data.task;

            setTasks((currentTasks) =>
                currentTasks.map((task) =>
                    task._id === editingTask._id
                        ? updatedTask
                        : task
                )
            );

            setShowEditModal(false);
            setEditingTask(null);

            setFormData({
                title: "",
                description: "",
                assignedTo: "",
                priority: "medium",
                dueDate: ""
            });

            setSuccess(
                "Task updated successfully."
            );

        } catch (error) {
            console.error(
                "Update task error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to update task."
            );

        } finally {
            setUpdatingTask(null);
        }
    };

    // Open delete modal
    const openDeleteModal = (task) => {
        setDeletingTask(task);
        setError("");
        setShowDeleteModal(true);
    };

    // Delete task
    const handleDeleteTask = async () => {
        if (!deletingTask) {
            return;
        }

        try {
            setUpdatingTask(
                deletingTask._id
            );

            setError("");
            setSuccess("");

            await api.delete(
                `/tasks/${deletingTask._id}`
            );

            setTasks((currentTasks) =>
                currentTasks.filter(
                    (task) =>
                        task._id !==
                        deletingTask._id
                )
            );

            setShowDeleteModal(false);

            setSuccess(
                "Task deleted successfully."
            );

            setDeletingTask(null);

        } catch (error) {
            console.error(
                "Delete task error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to delete task."
            );

        } finally {
            setUpdatingTask(null);
        }
    };

    const todoTasks = tasks.filter(
        (task) =>
            task.status === "todo"
    );

    const inProgressTasks = tasks.filter(
        (task) =>
            task.status === "in-progress"
    );

    const completedTasks = tasks.filter(
        (task) =>
            task.status === "completed"
    );

    const isOwner =
        project?.owner?._id === user?._id;

    // Render task card
    const renderTask = (task) => {
        const isUpdating =
            updatingTask === task._id;

        return (
            <div
                key={task._id}
                className="rounded-lg border border-slate-800 bg-[#0B1120] p-4"
            >

                <div className="flex items-start justify-between gap-3">

                    <h3 className="text-sm font-medium text-white">
                        {task.title}
                    </h3>

                    <span
                        className={`rounded-md px-2 py-1 text-xs ${
                            task.priority === "high"
                                ? "bg-red-500/10 text-red-400"
                                : task.priority === "medium"
                                ? "bg-orange-500/10 text-orange-400"
                                : "bg-slate-700 text-slate-300"
                        }`}
                    >
                        {task.priority}
                    </span>

                </div>


                {task.description && (
                    <p className="mt-3 text-xs leading-5 text-slate-500">
                        {task.description}
                    </p>
                )}


                {task.assignedTo && (
                    <div className="mt-4">

                        <p className="text-xs text-slate-600">
                            Assigned to
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            {task.assignedTo.name}
                        </p>

                    </div>
                )}


                {task.dueDate && (
                    <div className="mt-3">

                        <p className="text-xs text-slate-600">
                            Due date
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            {new Date(
                                task.dueDate
                            ).toLocaleDateString()}
                        </p>

                    </div>
                )}


                <div className="mt-4 border-t border-slate-800 pt-3">

                    <p className="mb-2 text-xs text-slate-600">
                        Move task
                    </p>

                    <select
                        value={task.status}
                        disabled={isUpdating}
                        onChange={(event) =>
                            handleStatusChange(
                                task._id,
                                event.target.value
                            )
                        }
                        className="w-full rounded-md border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-slate-300 outline-none focus:border-orange-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <option value="todo">
                            Todo
                        </option>

                        <option value="in-progress">
                            In Progress
                        </option>

                        <option value="completed">
                            Completed
                        </option>
                    </select>

                </div>


                {/* Owner Actions */}
                {isOwner && (
                    <div className="mt-3 flex gap-2">

                        <button
                            onClick={() =>
                                openEditModal(
                                    task
                                )
                            }
                            disabled={isUpdating}
                            className="flex-1 rounded-md border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-orange-500 hover:text-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Edit
                        </button>

                        <button
                            onClick={() =>
                                openDeleteModal(
                                    task
                                )
                            }
                            disabled={isUpdating}
                            className="flex-1 rounded-md border border-red-500/30 bg-red-500/5 px-3 py-2 text-xs font-medium text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Delete
                        </button>

                    </div>
                )}

            </div>
        );
    };

    return (
        <div className="min-h-screen px-8 py-8">

            {/* Header */}
            <div className="mb-8 flex items-start justify-between gap-6">

                <div>

                    <p className="text-sm text-slate-500">
                        Project Workspace
                    </p>

                    <h1 className="mt-2 text-3xl font-semibold text-white">
                        Tasks
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Track project work from planning
                        to completion.
                    </p>

                </div>


                <div className="flex items-center gap-3">

                    {isOwner && (
                        <button
                            onClick={() =>
                                setShowCreateModal(
                                    true
                                )
                            }
                            className="rounded-md bg-orange-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-400"
                        >
                            + Create Task
                        </button>
                    )}

                    <Link
                        to={`/projects/${projectId}`}
                        className="rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-orange-500 hover:text-orange-400"
                    >
                        Back to Project
                    </Link>

                </div>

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

                <div className="rounded-xl border border-slate-800 bg-[#111827] p-10 text-center">

                    <p className="text-sm text-slate-400">
                        Loading tasks...
                    </p>

                </div>

            ) : (

                <div className="grid gap-5 lg:grid-cols-3">

                    {/* TODO */}
                    <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">

                        <div className="mb-4 flex items-center justify-between">

                            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
                                Todo
                            </h2>

                            <span className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-400">
                                {todoTasks.length}
                            </span>

                        </div>

                        <div className="space-y-3">

                            {todoTasks.length === 0 ? (
                                <p className="rounded-lg border border-dashed border-slate-800 p-6 text-center text-xs text-slate-600">
                                    No tasks
                                </p>
                            ) : (
                                todoTasks.map(
                                    renderTask
                                )
                            )}

                        </div>

                    </div>


                    {/* IN PROGRESS */}
                    <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">

                        <div className="mb-4 flex items-center justify-between">

                            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
                                In Progress
                            </h2>

                            <span className="rounded-md bg-orange-500/10 px-2 py-1 text-xs text-orange-400">
                                {inProgressTasks.length}
                            </span>

                        </div>

                        <div className="space-y-3">

                            {inProgressTasks.length === 0 ? (
                                <p className="rounded-lg border border-dashed border-slate-800 p-6 text-center text-xs text-slate-600">
                                    No tasks
                                </p>
                            ) : (
                                inProgressTasks.map(
                                    renderTask
                                )
                            )}

                        </div>

                    </div>


                    {/* COMPLETED */}
                    <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">

                        <div className="mb-4 flex items-center justify-between">

                            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
                                Completed
                            </h2>

                            <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-xs text-emerald-400">
                                {completedTasks.length}
                            </span>

                        </div>

                        <div className="space-y-3">

                            {completedTasks.length === 0 ? (
                                <p className="rounded-lg border border-dashed border-slate-800 p-6 text-center text-xs text-slate-600">
                                    No tasks
                                </p>
                            ) : (
                                completedTasks.map(
                                    renderTask
                                )
                            )}

                        </div>

                    </div>

                </div>
            )}


            {/* CREATE TASK MODAL */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">

                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">

                        <div className="flex items-start justify-between">

                            <div>

                                <h2 className="text-lg font-semibold text-white">
                                    Create Task
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Add a new task to this
                                    project.
                                </p>

                            </div>

                            <button
                                onClick={() =>
                                    setShowCreateModal(
                                        false
                                    )
                                }
                                disabled={
                                    creatingTask
                                }
                                className="text-xl text-slate-500 hover:text-white"
                            >
                                ×
                            </button>

                        </div>


                        <form
                            onSubmit={
                                handleCreateTask
                            }
                            className="mt-6 space-y-5"
                        >

                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Task Title
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    value={
                                        formData.title
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    placeholder="e.g. Build login page"
                                    className="mt-2 w-full rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-orange-500"
                                />
                            </div>


                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={
                                        formData.description
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    rows="4"
                                    placeholder="Describe what needs to be done..."
                                    className="mt-2 w-full resize-none rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-orange-500"
                                />
                            </div>


                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Assign To
                                </label>

                                <select
                                    name="assignedTo"
                                    value={
                                        formData.assignedTo
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    className="mt-2 w-full rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-500"
                                >

                                    <option value="">
                                        Unassigned
                                    </option>

                                    {project?.members?.map(
                                        (member) => (
                                            <option
                                                key={
                                                    member._id
                                                }
                                                value={
                                                    member._id
                                                }
                                            >
                                                {
                                                    member.name
                                                }
                                            </option>
                                        )
                                    )}

                                </select>
                            </div>


                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Priority
                                </label>

                                <select
                                    name="priority"
                                    value={
                                        formData.priority
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    className="mt-2 w-full rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-500"
                                >
                                    <option value="low">
                                        Low
                                    </option>

                                    <option value="medium">
                                        Medium
                                    </option>

                                    <option value="high">
                                        High
                                    </option>
                                </select>
                            </div>


                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Due Date
                                </label>

                                <input
                                    type="date"
                                    name="dueDate"
                                    value={
                                        formData.dueDate
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    className="mt-2 w-full rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-500"
                                />
                            </div>


                            <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowCreateModal(
                                            false
                                        )
                                    }
                                    className="rounded-md border border-slate-700 px-4 py-2 text-sm text-slate-300"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        creatingTask
                                    }
                                    className="rounded-md bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-400 disabled:opacity-50"
                                >
                                    {creatingTask
                                        ? "Creating..."
                                        : "Create Task"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}


            {/* EDIT TASK MODAL */}
            {showEditModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">

                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">

                        <div className="flex items-start justify-between">

                            <div>

                                <h2 className="text-lg font-semibold text-white">
                                    Edit Task
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Update task details.
                                </p>

                            </div>

                            <button
                                onClick={() =>
                                    setShowEditModal(
                                        false
                                    )
                                }
                                disabled={
                                    updatingTask !==
                                    null
                                }
                                className="text-xl text-slate-500 hover:text-white"
                            >
                                ×
                            </button>

                        </div>


                        <form
                            onSubmit={
                                handleUpdateTask
                            }
                            className="mt-6 space-y-5"
                        >

                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Task Title
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    value={
                                        formData.title
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    className="mt-2 w-full rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                                />
                            </div>


                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={
                                        formData.description
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    rows="4"
                                    className="mt-2 w-full resize-none rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                                />
                            </div>


                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Assign To
                                </label>

                                <select
                                    name="assignedTo"
                                    value={
                                        formData.assignedTo
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    className="mt-2 w-full rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-500"
                                >

                                    <option value="">
                                        Unassigned
                                    </option>

                                    {project?.members?.map(
                                        (member) => (
                                            <option
                                                key={
                                                    member._id
                                                }
                                                value={
                                                    member._id
                                                }
                                            >
                                                {
                                                    member.name
                                                }
                                            </option>
                                        )
                                    )}

                                </select>
                            </div>


                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Priority
                                </label>

                                <select
                                    name="priority"
                                    value={
                                        formData.priority
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    className="mt-2 w-full rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-500"
                                >

                                    <option value="low">
                                        Low
                                    </option>

                                    <option value="medium">
                                        Medium
                                    </option>

                                    <option value="high">
                                        High
                                    </option>

                                </select>
                            </div>


                            <div>
                                <label className="text-sm font-medium text-slate-300">
                                    Due Date
                                </label>

                                <input
                                    type="date"
                                    name="dueDate"
                                    value={
                                        formData.dueDate
                                    }
                                    onChange={
                                        handleInputChange
                                    }
                                    className="mt-2 w-full rounded-md border border-slate-700 bg-[#0B1120] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-500"
                                />
                            </div>


                            <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowEditModal(
                                            false
                                        )
                                    }
                                    className="rounded-md border border-slate-700 px-4 py-2 text-sm text-slate-300"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        updatingTask !==
                                        null
                                    }
                                    className="rounded-md bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-400 disabled:opacity-50"
                                >
                                    {updatingTask
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}


            {/* DELETE CONFIRMATION MODAL */}
            {showDeleteModal &&
                deletingTask && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">

                        <div className="w-full max-w-md rounded-xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">

                            <h2 className="text-lg font-semibold text-white">
                                Delete Task
                            </h2>

                            <p className="mt-4 text-sm leading-6 text-slate-400">
                                Are you sure you want to
                                delete{" "}
                                <span className="font-medium text-white">
                                    {deletingTask.title}
                                </span>
                                ?
                            </p>

                            <p className="mt-2 text-xs text-slate-600">
                                This action cannot be undone.
                            </p>


                            <div className="mt-6 flex justify-end gap-3">

                                <button
                                    onClick={() =>
                                        setShowDeleteModal(
                                            false
                                        )
                                    }
                                    disabled={
                                        updatingTask !==
                                        null
                                    }
                                    className="rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={
                                        handleDeleteTask
                                    }
                                    disabled={
                                        updatingTask !==
                                        null
                                    }
                                    className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/20 disabled:opacity-50"
                                >
                                    {updatingTask
                                        ? "Deleting..."
                                        : "Delete Task"}
                                </button>

                            </div>

                        </div>

                    </div>
                )}

        </div>
    );
};

export default ProjectTasks;
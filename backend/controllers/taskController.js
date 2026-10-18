const Task = require("../models/Task");
const Project = require("../models/Project");

const createTask = async (req, res) => {
    try {
        const { projectId } = req.params;

        const {
            title,
            description,
            assignedTo,
            priority,
            dueDate
        } = req.body;

        const userId = req.user.userId;

        // Check project
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Only project owner can create tasks
        if (project.owner.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message:
                    "Only the project owner can create tasks"
            });
        }

        // Title validation
        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required"
            });
        }

        // If assigning task, make sure user is a team member
        if (assignedTo) {

            const isMember = project.members.some(
                (memberId) =>
                    memberId.toString() === assignedTo
            );

            if (!isMember) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Task can only be assigned to a project member"
                });
            }
        }

        const task = await Task.create({
            title: title.trim(),
            description: description?.trim() || "",
            project: projectId,
            createdBy: userId,
            assignedTo: assignedTo || null,
            priority: priority || "medium",
            dueDate: dueDate || null
        });

        const populatedTask =
            await Task.findById(task._id)
                .populate(
                    "createdBy",
                    "name email"
                )
                .populate(
                    "assignedTo",
                    "name email"
                );

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            task: populatedTask
        });

    } catch (error) {

        console.error(
            "Create task error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to create task"
        });
    }
};


const getProjectTasks = async (req, res) => {
    try {
        const { projectId } = req.params;

        const userId = req.user.userId;

        // Check project
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Check whether user is a project member
        const isMember = project.members.some(
            (memberId) =>
                memberId.toString() === userId
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message:
                    "Only project members can view tasks"
            });
        }

        const tasks = await Task.find({
            project: projectId
        })
            .populate(
                "createdBy",
                "name email"
            )
            .populate(
                "assignedTo",
                "name email"
            )
            .sort({
                createdAt: -1
            });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {

        console.error(
            "Get project tasks error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch project tasks"
        });
    }
};

const updateTaskStatus = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { status } = req.body;

        const userId = req.user.userId;

        const allowedStatuses = [
            "todo",
            "in-progress",
            "completed"
        ];

        // Validate status
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status"
            });
        }

        // Find task
        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        // Find project
        const project = await Project.findById(
            task.project
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Check membership
        const isMember = project.members.some(
            (memberId) =>
                memberId.toString() === userId
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message:
                    "Only project members can update tasks"
            });
        }

        // Update status
        task.status = status;

        await task.save();

        const updatedTask =
            await Task.findById(task._id)
                .populate(
                    "createdBy",
                    "name email"
                )
                .populate(
                    "assignedTo",
                    "name email"
                );

        return res.status(200).json({
            success: true,
            message: "Task status updated successfully",
            task: updatedTask
        });

    } catch (error) {

        console.error(
            "Update task status error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to update task status"
        });
    }
};

const updateTask = async (req, res) => {
    try {
        const { taskId } = req.params;

        const {
            title,
            description,
            assignedTo,
            priority,
            dueDate
        } = req.body;

        const userId = req.user.userId;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const project = await Project.findById(
            task.project
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Only project owner can edit task details
        if (project.owner.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message:
                    "Only the project owner can edit task details"
            });
        }

        // Validate assigned member
        if (assignedTo) {
            const isMember = project.members.some(
                (memberId) =>
                    memberId.toString() === assignedTo
            );

            if (!isMember) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Task can only be assigned to a project member"
                });
            }

            task.assignedTo = assignedTo;
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Task title is required"
                });
            }

            task.title = title.trim();
        }

        if (description !== undefined) {
            task.description =
                description.trim();
        }

        if (priority !== undefined) {
            const allowedPriorities = [
                "low",
                "medium",
                "high"
            ];

            if (
                !allowedPriorities.includes(
                    priority
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task priority"
                });
            }

            task.priority = priority;
        }

        if (dueDate !== undefined) {
            task.dueDate = dueDate || null;
        }

        await task.save();

        const updatedTask =
            await Task.findById(task._id)
                .populate(
                    "createdBy",
                    "name email"
                )
                .populate(
                    "assignedTo",
                    "name email"
                );

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task: updatedTask
        });

    } catch (error) {

        console.error(
            "Update task error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to update task"
        });
    }
};

const deleteTask = async (req, res) => {
    try {
        const { taskId } = req.params;

        const userId = req.user.userId;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const project = await Project.findById(
            task.project
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Only project owner can delete tasks
        if (project.owner.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message:
                    "Only the project owner can delete tasks"
            });
        }

        await Task.findByIdAndDelete(taskId);

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {

        console.error(
            "Delete task error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to delete task"
        });
    }
};

module.exports = {
    createTask,
    getProjectTasks,
    updateTaskStatus,
    updateTask,
    deleteTask

};
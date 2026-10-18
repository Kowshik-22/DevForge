
const Project = require("../models/Project");
const Task = require("../models/Task");
const JoinRequest = require("../models/JoinRequest");
const Message = require("../models/Message");

// Create a project
const createProject = async (req, res) => {
    try {
        const {
            title,
            description,
            requiredSkills,
            teamSize,
            category,
            githubUrl
        } = req.body;

        if (!title || !description || !teamSize || !category) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        const project = await Project.create({
            title,
            description,
            owner: req.user.userId,
            requiredSkills: requiredSkills || [],
            teamSize,
            members: [req.user.userId],
            category,
            githubUrl: githubUrl || ""
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            project
        });
    } catch (error) {
        console.error("Create project error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create project"
        });
    }
};


// Get all projects with optional search/filter
const getProjects = async (req, res) => {
    try {
        const { search, category, status } = req.query;
        const filter = {};

        if (search) {
            filter.$or = [
                {
                    title: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];
        }

        if (category) {
            filter.category = category;
        }

        if (status) {
            filter.status = status;
        }

        const projects = await Project.find(filter)
            .populate("owner", "name email")
            .populate("members", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: projects.length,
            projects
        });
    } catch (error) {
        console.error("Get projects error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch projects"
        });
    }
};


// Get one project by ID
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("owner", "name email")
            .populate("members", "name email");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            project
        });
    } catch (error) {
        console.error("Get project error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch project"
        });
    }
};


// Update a project
const updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (project.owner.toString() !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this project"
            });
        }

        const {
            title,
            description,
            requiredSkills,
            teamSize,
            category,
            status,
            githubUrl
        } = req.body;

        if (title !== undefined) project.title = title;
        if (description !== undefined) project.description = description;
        if (requiredSkills !== undefined) {
            project.requiredSkills = requiredSkills;
        }
        if (teamSize !== undefined) project.teamSize = teamSize;
        if (category !== undefined) project.category = category;
        if (status !== undefined) project.status = status;
        if (githubUrl !== undefined) project.githubUrl = githubUrl;

        const updatedProject = await project.save();

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project: updatedProject
        });
    } catch (error) {
        console.error("Update project error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update project"
        });
    }
};


// Delete a project and its associated data
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Only the project owner can delete it.
        if (project.owner.toString() !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this project"
            });
        }

        // Remove project-specific records.
        await Task.deleteMany({ project: project._id });
        await JoinRequest.deleteMany({ project: project._id });
        await Message.deleteMany({ project: project._id });

        // Remove the project itself.
        await Project.findByIdAndDelete(project._id);

        return res.status(200).json({
            success: true,
            message: "Project and associated data deleted successfully"
        });
    } catch (error) {
        console.error("Delete project error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete project"
        });
    }
};


// Leave a project
const leaveProject = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (project.owner.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: "Project owner cannot leave the project"
            });
        }

        const isMember = project.members.some(
            (memberId) => memberId.toString() === userId
        );

        if (!isMember) {
            return res.status(400).json({
                success: false,
                message: "You are not a member of this project"
            });
        }

        project.members = project.members.filter(
            (memberId) => memberId.toString() !== userId
        );

        await project.save();

        return res.status(200).json({
            success: true,
            message: "You have left the project successfully",
            project
        });
    } catch (error) {
        console.error("Leave project error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to leave project"
        });
    }
};


// Remove a team member
const removeMember = async (req, res) => {
    try {
        const { id, memberId } = req.params;
        const userId = req.user.userId;

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (project.owner.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the project owner can remove members"
            });
        }

        if (memberId === userId) {
            return res.status(400).json({
                success: false,
                message: "Project owner cannot remove themselves"
            });
        }

        const isMember = project.members.some(
            (member) => member.toString() === memberId
        );

        if (!isMember) {
            return res.status(400).json({
                success: false,
                message: "User is not a member of this project"
            });
        }

        project.members = project.members.filter(
            (member) => member.toString() !== memberId
        );

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Member removed successfully",
            project
        });
    } catch (error) {
        console.error("Remove member error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to remove member"
        });
    }
};


module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    leaveProject,
    removeMember
};

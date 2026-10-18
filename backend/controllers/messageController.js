const mongoose = require("mongoose");

const Project = require("../models/Project");
const Message = require("../models/Message");

// Check whether a user owns or belongs to a project.
const hasProjectAccess = (project, userId) => {
    if (!project || !userId) {
        return false;
    }

    const id = userId.toString();

    const isOwner =
        project.owner?.toString() === id;

    const isMember = project.members?.some(
        (memberId) => memberId.toString() === id
    );

    return isOwner || isMember;
};

// GET /api/chat/projects
// Return only projects accessible to the logged-in user.
const getChatProjects = async (req, res) => {
    try {
        const userId = req.user?.userId;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid authenticated user"
            });
        }

        const projects = await Project.find({
            $or: [
                { owner: userId },
                { members: userId }
            ]
        })
            .select(
                "title description owner members category status updatedAt"
            )
            .sort({ updatedAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            projects
        });
    } catch (error) {
        console.error("Get chat projects error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch chat projects"
        });
    }
};

// GET /api/projects/:projectId/messages
// Only the owner and current members may access history.
const getProjectMessages = async (req, res) => {
    try {
        const { projectId } = req.params;
        const userId = req.user?.userId;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid authenticated user"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (!hasProjectAccess(project, userId)) {
            return res.status(403).json({
                success: false,
                message: "You do not have access to this project chat"
            });
        }

        const messages = await Message.find({
            project: projectId
        })
            .populate({
                path: "sender",
                select: "name"
            })
            .sort({ createdAt: 1 })
            .lean();

        return res.status(200).json({
            success: true,
            messages
        });
    } catch (error) {
        console.error("Get project messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch project messages"
        });
    }
};

module.exports = {
    getChatProjects,
    getProjectMessages
};
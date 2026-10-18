
const mongoose = require("mongoose");
const JoinRequest = require("../models/JoinRequest");
const Project = require("../models/Project");

// Create a join request
const createJoinRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Check whether the user is already the owner or a member.
        const isOwner =
            project.owner.toString() === userId.toString();

        const isMember = project.members.some(
            (memberId) =>
                memberId.toString() === userId.toString()
        );

        if (isOwner || isMember) {
            return res.status(400).json({
                success: false,
                message: "You are already a member of this project"
            });
        }

        // Check team capacity.
        if (project.members.length >= project.teamSize) {
            return res.status(400).json({
                success: false,
                message: "This project team is already full"
            });
        }

        // Only a pending request blocks another request.
        // Old accepted or rejected requests do not block rejoining.
        const existingRequest = await JoinRequest.findOne({
            project: id,
            user: userId,
            status: "pending"
        });

        if (existingRequest) {
            return res.status(400).json({
                success: false,
                message: "You already have a pending request for this project"
            });
        }

        const joinRequest = await JoinRequest.create({
            project: id,
            user: userId,
            status: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Join request sent successfully",
            joinRequest
        });

    } catch (error) {
        console.error("Create join request error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to send join request"
        });
    }
};


// Get pending join requests for a project.
// Only the project owner can access this endpoint.
const getJoinRequests = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (project.owner.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view join requests"
            });
        }

        const requests = await JoinRequest.find({
            project: id,
            status: "pending"
        })
            .populate("user", "name email skills bio profileImage")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get join requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch join requests"
        });
    }
};


// Get current user's join request status.
// Current membership takes priority over historical requests.
const getMyJoinRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const isOwner =
            project.owner.toString() === userId.toString();

        const isMember = project.members.some(
            (memberId) =>
                memberId.toString() === userId.toString()
        );

        if (isOwner) {
            return res.status(200).json({
                success: true,
                status: "owner",
                hasPendingRequest: false
            });
        }

        if (isMember) {
            return res.status(200).json({
                success: true,
                status: "member",
                hasPendingRequest: false
            });
        }

        // A pending request is the only request state
        // that should prevent the user from requesting again.
        const pendingRequest = await JoinRequest.findOne({
            project: id,
            user: userId,
            status: "pending"
        }).sort({ createdAt: -1 });

        if (pendingRequest) {
            return res.status(200).json({
                success: true,
                status: "pending",
                hasPendingRequest: true
            });
        }

        // No membership and no pending request:
        // the user may submit a new request.
        return res.status(200).json({
            success: true,
            status: null,
            hasPendingRequest: false
        });

    } catch (error) {
        console.error("Get my join request status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch join request status"
        });
    }
};


// Accept a join request
const acceptJoinRequest = async (req, res) => {
    try {
        const { projectId, requestId } = req.params;
        const userId = req.user.userId;

        if (
            !mongoose.Types.ObjectId.isValid(projectId) ||
            !mongoose.Types.ObjectId.isValid(requestId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project or request ID"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (project.owner.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage join requests"
            });
        }

        const joinRequest = await JoinRequest.findOne({
            _id: requestId,
            project: projectId
        });

        if (!joinRequest) {
            return res.status(404).json({
                success: false,
                message: "Join request not found"
            });
        }

        if (joinRequest.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This join request has already been processed"
            });
        }

        // Prevent duplicate membership.
        const alreadyMember = project.members.some(
            (memberId) =>
                memberId.toString() === joinRequest.user.toString()
        );

        if (alreadyMember) {
            joinRequest.status = "accepted";
            await joinRequest.save();

            return res.status(200).json({
                success: true,
                message: "User is already a member of this project",
                joinRequest,
                project
            });
        }

        if (project.members.length >= project.teamSize) {
            return res.status(400).json({
                success: false,
                message: "The project team is already full"
            });
        }

        project.members.push(joinRequest.user);
        await project.save();

        joinRequest.status = "accepted";
        await joinRequest.save();

        return res.status(200).json({
            success: true,
            message: "Join request accepted successfully",
            joinRequest,
            project
        });

    } catch (error) {
        console.error("Accept join request error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to accept join request"
        });
    }
};


// Reject a join request
const rejectJoinRequest = async (req, res) => {
    try {
        const { projectId, requestId } = req.params;
        const userId = req.user.userId;

        if (
            !mongoose.Types.ObjectId.isValid(projectId) ||
            !mongoose.Types.ObjectId.isValid(requestId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project or request ID"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (project.owner.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage join requests"
            });
        }

        const joinRequest = await JoinRequest.findOne({
            _id: requestId,
            project: projectId
        });

        if (!joinRequest) {
            return res.status(404).json({
                success: false,
                message: "Join request not found"
            });
        }

        if (joinRequest.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This join request has already been processed"
            });
        }

        joinRequest.status = "rejected";
        await joinRequest.save();

        return res.status(200).json({
            success: true,
            message: "Join request rejected successfully",
            joinRequest
        });

    } catch (error) {
        console.error("Reject join request error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reject join request"
        });
    }
};

// View the profile of a developer who requested to join a project.
// Only that project's owner can view the applicant's profile.
const getJoinRequestProfile = async (req, res) => {
    try {
        const { projectId, requestId } = req.params;
        const userId = req.user.userId;

        if (
            !mongoose.Types.ObjectId.isValid(projectId) ||
            !mongoose.Types.ObjectId.isValid(requestId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project or request ID"
            });
        }

        // Find the project.
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Only the project owner can view applicant profiles.
        if (project.owner.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only the project owner can view applicant profiles"
            });
        }

        // Confirm that this request belongs to this project.
        const joinRequest = await JoinRequest.findOne({
            _id: requestId,
            project: projectId
        }).populate("user", "name email skills bio createdAt");

        if (!joinRequest || !joinRequest.user) {
            return res.status(404).json({
                success: false,
                message: "Applicant or join request not found"
            });
        }

        return res.status(200).json({
            success: true,
            profile: joinRequest.user
        });

    } catch (error) {
        console.error("Get join request profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch applicant profile"
        });
    }
};


module.exports = {
    createJoinRequest,
    getJoinRequests,
    getMyJoinRequestStatus,
    acceptJoinRequest,
    rejectJoinRequest,
    getJoinRequestProfile
};

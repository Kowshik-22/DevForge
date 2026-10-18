const express = require("express");

const {
    createJoinRequest,
    getJoinRequests,
    getMyJoinRequestStatus,
    acceptJoinRequest,
    rejectJoinRequest,
    getJoinRequestProfile
} = require("../controllers/joinRequestController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();


// Send join request
router.post(
    "/projects/:id/join",
    protect,
    createJoinRequest
);


// Get all pending join requests
// Only project owner is authorized
router.get(
    "/projects/:id/join-requests",
    protect,
    getJoinRequests
);


// Get current user's join request status
router.get(
    "/projects/:id/join-request/status",
    protect,
    getMyJoinRequestStatus
);


// Accept join request
router.put(
    "/projects/:projectId/join-requests/:requestId/accept",
    protect,
    acceptJoinRequest
);


// Reject join request
router.put(
    "/projects/:projectId/join-requests/:requestId/reject",
    protect,
    rejectJoinRequest
);

// View an applicant's profile
router.get(
    "/projects/:projectId/join-requests/:requestId/profile",
    protect,
    getJoinRequestProfile
);


module.exports = router;
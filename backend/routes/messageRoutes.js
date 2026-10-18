const express = require("express");
const router = express.Router();

const {
    getChatProjects,
    getProjectMessages
} = require("../controllers/messageController");

const protect = require("../middleware/authMiddleware");

// GET /api/chat/projects
// Returns only projects owned by the logged-in user
// or projects where the user is a team member.
router.get(
    "/chat/projects",
    protect,
    getChatProjects
);

// GET /api/projects/:projectId/messages
// Returns message history only if the user is the owner
// or a member of the requested project.
router.get(
    "/projects/:projectId/messages",
    protect,
    getProjectMessages
);

module.exports = router;
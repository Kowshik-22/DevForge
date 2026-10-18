const express = require("express");

const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    leaveProject,
    removeMember


} = require("../controllers/projectController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Create project
router.post(
    "/",
    protect,
    createProject
);

// Get all projects
router.get(
    "/",
    getProjects
);

// Get single project
router.get(
    "/:id",
    getProjectById
);

router.put(
    "/:id",
    protect,
    updateProject
);


router.delete(
    "/:id",
    protect,
    deleteProject
);

router.delete(
    "/:id/leave",
    protect,
    leaveProject
);

router.delete(
    "/:id/members/:memberId",
    protect,
    removeMember
);

module.exports = router;
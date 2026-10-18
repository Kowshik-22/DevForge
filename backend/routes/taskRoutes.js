const express = require("express");

const {
    createTask,
    getProjectTasks,
    updateTaskStatus,
    updateTask,
    deleteTask

} = require("../controllers/taskController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
    "/projects/:projectId/tasks",
    protect,
    createTask
);

router.get(
    "/projects/:projectId/tasks",
    protect,
    getProjectTasks
);

router.put(
    "/tasks/:taskId/status",
    protect,
    updateTaskStatus
);

router.put(
    "/tasks/:taskId",
    protect,
    updateTask
);

router.delete(
    "/tasks/:taskId",
    protect,
    deleteTask
);

module.exports = router;
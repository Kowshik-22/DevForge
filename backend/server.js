const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const connectDB = require("./config/db");

// Models
const Project = require("./models/Project");
const Message = require("./models/Message");
const User = require("./models/User");

// Routes
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const joinRequestRoutes = require("./routes/joinRequestRoutes");
const taskRoutes = require("./routes/taskRoutes");
const messageRoutes = require("./routes/messageRoutes");

// Initialize Express
const app = express();
const PORT = process.env.PORT || 5000;

const CLIENT_URL =
    process.env.CLIENT_URL || "http://localhost:5173";

// Middleware
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

// ========================================
// HEALTH CHECK ROUTES
// ========================================

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to DevForge API"
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "DevForge backend is healthy"
    });
});

app.get("/api/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "DevForge API is working",
        version: "1.0"
    });
});

// ========================================
// API ROUTES
// ========================================

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api", joinRequestRoutes);
app.use("/api", taskRoutes);
app.use("/api", messageRoutes);

// ========================================
// CREATE HTTP SERVER
// ========================================

const server = http.createServer(app);

// ========================================
// INITIALIZE SOCKET.IO
// ========================================

const io = new Server(server, {
    cors: {
        origin: CLIENT_URL,
        methods: ["GET", "POST"]
    }
});

// ========================================
// PROJECT ACCESS HELPER
// ========================================

const hasProjectAccess = (project, userId) => {
    if (!project || !userId) {
        return false;
    }

    const currentUserId = userId.toString();

    const isOwner =
        project.owner?.toString() === currentUserId;

    const isMember = project.members?.some(
        (memberId) =>
            memberId.toString() === currentUserId
    );

    return isOwner || isMember;
};

// ========================================
// SOCKET.IO JWT AUTHENTICATION
// ========================================

io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
        return next(
            new Error("Authentication required")
        );
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (!decoded.userId) {
            return next(
                new Error("Invalid authentication token")
            );
        }

        socket.userId = decoded.userId.toString();

        next();
    } catch (error) {
        next(
            new Error("Invalid or expired token")
        );
    }
});

// ========================================
// REMOVE UNAUTHORIZED ROOM MEMBERS
// ========================================

// Recheck active sockets before broadcasting.
// This removes users who no longer own or belong
// to the project from its chat room.
const removeUnauthorizedRoomSockets = async (
    project,
    roomName
) => {
    const roomSockets = await io
        .in(roomName)
        .fetchSockets();

    for (const roomSocket of roomSockets) {
        const hasAccess = hasProjectAccess(
            project,
            roomSocket.userId
        );

        if (!hasAccess) {
            await roomSocket.leave(roomName);

            console.log(
                `Removed unauthorized socket ${roomSocket.id} from ${roomName}`
            );
        }
    }
};

// ========================================
// AUTHENTICATED SOCKET CONNECTIONS
// ========================================

io.on("connection", (socket) => {
    console.log(
        "Authenticated user connected:",
        socket.userId,
        "Socket:",
        socket.id
    );

    // ========================================
    // JOIN PROJECT CHAT ROOM
    // ========================================

    socket.on(
        "join-project",
        async (projectId, callback) => {
            try {
                if (
                    typeof projectId !== "string" ||
                    !mongoose.Types.ObjectId.isValid(
                        projectId
                    )
                ) {
                    return callback?.({
                        success: false,
                        message: "Invalid project ID"
                    });
                }

                const project =
                    await Project.findById(projectId);

                if (!project) {
                    return callback?.({
                        success: false,
                        message: "Project not found"
                    });
                }

                // Only the owner and current members
                // can join this project's chat.
                if (
                    !hasProjectAccess(
                        project,
                        socket.userId
                    )
                ) {
                    return callback?.({
                        success: false,
                        message:
                            "You are not a member of this project"
                    });
                }

                const roomName =
                    `project:${projectId}`;

                await socket.join(roomName);

                console.log(
                    `User ${socket.userId} joined ${roomName}`
                );

                return callback?.({
                    success: true,
                    message:
                        "Joined project chat successfully",
                    projectId
                });
            } catch (error) {
                console.error(
                    "Join project chat error:",
                    error
                );

                return callback?.({
                    success: false,
                    message:
                        "Unable to join project chat"
                });
            }
        }
    );

    // ========================================
    // LEAVE PROJECT CHAT ROOM
    // ========================================

    socket.on(
        "leave-project",
        async (projectId, callback) => {
            try {
                if (
                    typeof projectId !== "string" ||
                    !mongoose.Types.ObjectId.isValid(
                        projectId
                    )
                ) {
                    return callback?.({
                        success: false,
                        message: "Invalid project ID"
                    });
                }

                const roomName =
                    `project:${projectId}`;

                await socket.leave(roomName);

                console.log(
                    `User ${socket.userId} left ${roomName}`
                );

                return callback?.({
                    success: true,
                    message: "Left project chat"
                });
            } catch (error) {
                console.error(
                    "Leave project chat error:",
                    error
                );

                return callback?.({
                    success: false,
                    message:
                        "Unable to leave project chat"
                });
            }
        }
    );

    // ========================================
    // SEND AND SAVE CHAT MESSAGE
    // ========================================

    socket.on(
        "send-message",
        async (data, callback) => {
            try {
                const { projectId, text } = data || {};

                // Validate project ID
                if (
                    typeof projectId !== "string" ||
                    !mongoose.Types.ObjectId.isValid(
                        projectId
                    )
                ) {
                    return callback?.({
                        success: false,
                        message: "Invalid project ID"
                    });
                }

                // Validate message text
                if (
                    typeof text !== "string" ||
                    !text.trim()
                ) {
                    return callback?.({
                        success: false,
                        message:
                            "Message cannot be empty"
                    });
                }

                const cleanText = text.trim();

                if (cleanText.length > 2000) {
                    return callback?.({
                        success: false,
                        message:
                            "Message cannot exceed 2000 characters"
                    });
                }

                // Check that the project exists
                const project =
                    await Project.findById(projectId);

                if (!project) {
                    return callback?.({
                        success: false,
                        message: "Project not found"
                    });
                }

                const roomName =
                    `project:${projectId}`;

                // Verify current membership in MongoDB.
                // Being in a socket room alone is not enough.
                if (
                    !hasProjectAccess(
                        project,
                        socket.userId
                    )
                ) {
                    await socket.leave(roomName);

                    return callback?.({
                        success: false,
                        message:
                            "You do not have access to this project chat"
                    });
                }

                // Ensure the sender joined this room.
                if (!socket.rooms.has(roomName)) {
                    return callback?.({
                        success: false,
                        message:
                            "Join the project chat before sending messages"
                    });
                }

                // Get the authenticated sender from the database.
                const sender = await User.findById(
                    socket.userId
                ).select("_id name");

                if (!sender) {
                    return callback?.({
                        success: false,
                        message:
                            "Authenticated sender not found"
                    });
                }

                // Save the message.
                const message = await Message.create({
                    project: projectId,
                    sender: sender._id,
                    text: cleanText
                });

                // Populate the sender's actual name.
                const savedMessage =
                    await Message.findById(message._id)
                        .populate({
                            path: "sender",
                            select: "name"
                        })
                        .lean();

                if (!savedMessage) {
                    return callback?.({
                        success: false,
                        message:
                            "Message saved but could not be retrieved"
                    });
                }

                // Remove unauthorized sockets before broadcasting.
                await removeUnauthorizedRoomSockets(
                    project,
                    roomName
                );

                // Send the saved message to authorized room members.
                io.to(roomName).emit(
                    "new-message",
                    savedMessage
                );

                console.log("Message sent:", {
                    projectId,
                    senderId: sender._id.toString(),
                    senderName: sender.name
                });

                return callback?.({
                    success: true,
                    message:
                        "Message sent successfully",
                    data: savedMessage
                });
            } catch (error) {
                console.error(
                    "Send message error:",
                    error
                );

                return callback?.({
                    success: false,
                    message: "Failed to send message"
                });
            }
        }
    );

    // ========================================
    // DISCONNECT
    // ========================================

    socket.on("disconnect", (reason) => {
        console.log(
            "User disconnected:",
            socket.userId,
            "Socket:",
            socket.id,
            "Reason:",
            reason
        );
    });
});

// ========================================
// CONNECT TO DATABASE AND START SERVER
// ========================================

connectDB()
    .then(() => {
        server.listen(PORT, () => {
            console.log(
                `DevForge backend running on port ${PORT}`
            );
        });
    })
    .catch((error) => {
        console.error(
            "Failed to connect to MongoDB:",
            error
        );

        process.exit(1);
    });
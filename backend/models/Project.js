const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
    {
        // Project name
        title: {
            type: String,
            required: true,
            trim: true
        },

        // Project description
        description: {
            type: String,
            required: true,
            trim: true
        },

        // User who created the project
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Skills required for the project
        requiredSkills: {
            type: [String],
            default: []
        },

        // Maximum number of team members
        teamSize: {
            type: Number,
            required: true,
            min: 1
        },

        // Users currently part of the project
        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ],

        // Project category
        category: {
            type: String,
            enum: [
                "Web Development",
                "AI/ML",
                "Mobile Development",
                "Data Science",
                "Cybersecurity",
                "Other"
            ],
            required: true
        },

        // Current project status
        status: {
            type: String,
            enum: [
                "recruiting",
                "in-progress",
                "completed"
            ],
            default: "recruiting"
        },

        // Optional GitHub repository
        githubUrl: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const Project = mongoose.model(
    "Project",
    projectSchema
);

module.exports = Project;
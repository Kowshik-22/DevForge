
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [name, setName] = useState("");
    const [skills, setSkills] = useState([]);
    const [skillInput, setSkillInput] = useState("");
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const loadProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/auth/me");
            const profile = response.data.user;

            setUser(profile);
            setName(profile.name || "");
            setSkills(profile.skills || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your profile."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    const startEditing = () => {
        setName(user.name || "");
        setSkills(user.skills || []);
        setSkillInput("");
        setMessage("");
        setError("");
        setEditing(true);
    };

    const cancelEditing = () => {
        setName(user.name || "");
        setSkills(user.skills || []);
        setSkillInput("");
        setEditing(false);
        setError("");
        setMessage("");
    };

    const addSkill = () => {
        const skill = skillInput.trim();

        if (!skill) return;

        if (skill.length > 50) {
            setError("Each skill must be 50 characters or fewer.");
            return;
        }

        if (skills.some(
            existing => existing.toLowerCase() === skill.toLowerCase()
        )) {
            setError("This skill has already been added.");
            return;
        }

        if (skills.length >= 30) {
            setError("You can add up to 30 skills.");
            return;
        }

        setSkills(previous => [...previous, skill]);
        setSkillInput("");
        setError("");
    };

    const removeSkill = (skillToRemove) => {
        setSkills(previous =>
            previous.filter(skill => skill !== skillToRemove)
        );
    };

    const handleSave = async (event) => {
        event.preventDefault();
        setError("");
        setMessage("");

        if (!name.trim()) {
            setError("Name is required.");
            return;
        }

        if (name.trim().length > 100) {
            setError("Name must be 100 characters or fewer.");
            return;
        }

        try {
            setSaving(true);

            const response = await api.put("/auth/me", {
                name: name.trim(),
                skills
            });

            const updatedUser = response.data.user;

            setUser(updatedUser);
            setName(updatedUser.name);
            setSkills(updatedUser.skills || []);
            setEditing(false);
            setMessage("Profile updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-slate-300
                            flex items-center justify-center">
                Loading your profile...
            </div>
        );
    }

    if (error && !user) {
        return (
            <div className="min-h-screen bg-slate-950 p-8 text-center">
                <p className="text-red-400 mb-4">{error}</p>
                <button
                    onClick={loadProfile}
                    className="rounded-lg bg-orange-500 px-5 py-2
                               font-semibold text-white hover:bg-orange-600"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100
                        sm:px-8">
            <div className="mx-auto max-w-3xl">

                <div className="mb-8">
                    <p className="mb-2 text-sm font-semibold uppercase
                                  tracking-widest text-orange-400">
                        DevForge / Account
                    </p>
                    <h1 className="text-3xl font-bold sm:text-4xl">
                        My Profile
                    </h1>
                    <p className="mt-2 text-slate-400">
                        Manage your personal information and technical skills.
                    </p>
                </div>

                {message && (
                    <div
                        role="status"
                        className="mb-5 rounded-xl border border-emerald-500/30
                                   bg-emerald-500/10 p-4 text-emerald-300"
                    >
                        {message}
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="mb-5 rounded-xl border border-red-500/30
                                   bg-red-500/10 p-4 text-red-300"
                    >
                        {error}
                    </div>
                )}

                <div className="rounded-2xl border border-slate-800
                                bg-slate-900 p-6 shadow-xl sm:p-8">

                    <div className="mb-8 flex flex-col gap-4 sm:flex-row
                                    sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-xl font-semibold">
                                Personal Information
                            </h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Your DevForge account details
                            </p>
                        </div>

                        {!editing && (
                            <button
                                onClick={startEditing}
                                className="rounded-lg bg-orange-500 px-5 py-2.5
                                           font-semibold text-white
                                           transition hover:bg-orange-600"
                            >
                                Edit Profile
                            </button>
                        )}
                    </div>

                    <form onSubmit={handleSave}>
                        <div className="space-y-6">

                            <div>
                                <label
                                    htmlFor="profile-name"
                                    className="mb-2 block text-sm font-medium
                                               text-slate-300"
                                >
                                    Full Name
                                </label>

                                <input
                                    id="profile-name"
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    readOnly={!editing}
                                    maxLength={100}
                                    required
                                    className={`w-full rounded-xl border
                                        border-slate-700 bg-slate-950 px-4 py-3
                                        outline-none transition
                                        focus:border-orange-500
                                        ${!editing ? "text-slate-400" : ""}`}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-email"
                                    className="mb-2 block text-sm font-medium
                                               text-slate-300"
                                >
                                    Email Address
                                </label>

                                <input
                                    id="profile-email"
                                    type="email"
                                    value={user?.email || ""}
                                    readOnly
                                    className="w-full cursor-not-allowed
                                               rounded-xl border border-slate-700
                                               bg-slate-950 px-4 py-3
                                               text-slate-400"
                                />

                                <p className="mt-2 text-xs text-slate-500">
                                    Your registered email cannot be edited here.
                                </p>
                            </div>

                            <div>
                                <div className="mb-3 flex items-center
                                                justify-between gap-3">
                                    <label className="text-sm font-medium
                                                      text-slate-300">
                                        Technical Skills
                                    </label>
                                    <span className="text-xs text-slate-500">
                                        {skills.length}/30
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {skills.length === 0 && (
                                        <p className="text-sm text-slate-500">
                                            No skills added yet.
                                        </p>
                                    )}

                                    {skills.map(skill => (
                                        <span
                                            key={skill}
                                            className="inline-flex items-center
                                                gap-2 rounded-lg border
                                                border-orange-500/20
                                                bg-orange-500/10 px-3 py-2
                                                text-sm text-orange-300"
                                        >
                                            {skill}

                                            {editing && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeSkill(skill)
                                                    }
                                                    aria-label={`Remove ${skill}`}
                                                    className="font-bold
                                                        text-orange-300
                                                        hover:text-white"
                                                >
                                                    ×
                                                </button>
                                            )}
                                        </span>
                                    ))}
                                </div>

                                {editing && (
                                    <div className="mt-4 flex flex-col
                                                    gap-2 sm:flex-row">
                                        <input
                                            type="text"
                                            value={skillInput}
                                            onChange={e =>
                                                setSkillInput(e.target.value)
                                            }
                                            onKeyDown={e => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    addSkill();
                                                }
                                            }}
                                            maxLength={50}
                                            placeholder="e.g. Java, React, MongoDB"
                                            aria-label="Add a technical skill"
                                            className="min-w-0 flex-1 rounded-xl
                                                border border-slate-700
                                                bg-slate-950 px-4 py-3
                                                outline-none focus:border-orange-500"
                                        />

                                        <button
                                            type="button"
                                            onClick={addSkill}
                                            disabled={skills.length >= 30}
                                            className="rounded-xl border
                                                border-orange-500 px-5 py-3
                                                font-semibold text-orange-400
                                                hover:bg-orange-500/10
                                                disabled:cursor-not-allowed
                                                disabled:opacity-50"
                                        >
                                            + Add Skill
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {editing && (
                            <div className="mt-8 flex flex-col-reverse
                                            gap-3 border-t border-slate-800
                                            pt-6 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={cancelEditing}
                                    disabled={saving}
                                    className="rounded-xl border border-slate-700
                                        px-5 py-3 font-semibold text-slate-300
                                        hover:bg-slate-800
                                        disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-orange-500
                                        px-6 py-3 font-semibold text-white
                                        hover:bg-orange-600
                                        disabled:cursor-not-allowed
                                        disabled:opacity-60"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        )}
                    </form>
                </div>

                <p className="mt-5 text-center text-sm text-slate-500">
                    Keep your skills up to date so your team profile
                    reflects what you can contribute.
                </p>
            </div>
        </div>
    );
}

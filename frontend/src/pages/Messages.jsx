import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import socket from "../services/socket";

const Messages = () => {
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState("");
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");

    const [loadingProjects, setLoadingProjects] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const bottomRef = useRef(null);

    // Remove a project from the chat UI if access is denied.
    const removeUnauthorizedProject = (projectId) => {
        setProjects((previous) =>
            previous.filter((project) => project._id !== projectId)
        );

        setSelectedProject((current) =>
            current === projectId ? "" : current
        );

        setMessages([]);
        setText("");
        setSending(false);
    };

    // Load only projects the logged-in user owns or belongs to.
    useEffect(() => {
        let cancelled = false;

        const fetchProjects = async () => {
            try {
                setLoadingProjects(true);
                setError("");

                // IMPORTANT: Do not use the public /projects endpoint here.
                const response = await api.get("/chat/projects");
                const list = response.data.projects || [];

                if (cancelled) return;

                setProjects(list);

                // Keep the current selection only if it is authorized.
                setSelectedProject((current) => {
                    const stillAuthorized = list.some(
                        (project) => project._id === current
                    );

                    if (stillAuthorized) {
                        return current;
                    }

                    return list[0]?._id || "";
                });
            } catch (err) {
                if (!cancelled) {
                    console.error("Fetch chat projects error:", err);

                    setProjects([]);
                    setSelectedProject("");
                    setMessages([]);

                    setError(
                        err.response?.data?.message ||
                        "Unable to load your project chats."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoadingProjects(false);
                }
            }
        };

        fetchProjects();

        return () => {
            cancelled = true;
        };
    }, []);

    // Connect to Socket.IO and join only the selected authorized project.
    useEffect(() => {
        if (!selectedProject) {
            setMessages([]);
            setText("");
            return;
        }

        let cancelled = false;
        let joined = false;

        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please log in to use project chat.");
            return;
        }

        const joinRoom = () => {
            if (cancelled || joined) return;

            socket.emit(
                "join-project",
                selectedProject,
                (result) => {
                    if (cancelled) return;

                    if (!result?.success) {
                        setError(
                            result?.message ||
                            "You don't have access to this project chat."
                        );

                        removeUnauthorizedProject(selectedProject);
                        return;
                    }

                    joined = true;
                    setError("");
                }
            );
        };

        const handleConnect = () => {
            joinRoom();
        };

        const handleConnectError = (err) => {
            if (!cancelled) {
                setError(
                    err.message || "Socket connection failed."
                );
            }
        };

        // Use the current logged-in user's token.
        socket.auth = { token };

        socket.on("connect", handleConnect);
        socket.on("connect_error", handleConnectError);

        // Reconnect with the current authentication token.
        socket.disconnect();
        socket.connect();

        return () => {
            cancelled = true;

            socket.off("connect", handleConnect);
            socket.off("connect_error", handleConnectError);

            if (socket.connected) {
                socket.emit("leave-project", selectedProject);
            }
        };
    }, [selectedProject]);

    // Fetch saved messages after selecting a project.
    useEffect(() => {
        if (!selectedProject) {
            setMessages([]);
            setLoadingMessages(false);
            return;
        }

        let cancelled = false;

        const fetchMessages = async () => {
            setMessages([]);
            setLoadingMessages(true);
            setError("");

            try {
                const response = await api.get(
                    `/projects/${selectedProject}/messages`
                );

                if (!cancelled) {
                    setMessages(response.data.messages || []);
                }
            } catch (err) {
                if (cancelled) return;

                console.error("Fetch messages error:", err);

                const status = err.response?.status;
                const message =
                    err.response?.data?.message ||
                    "Unable to load message history.";

                if (status === 403 || status === 404) {
                    setError(
                        "You are not a member of this project. Its chat has been removed from your list."
                    );

                    removeUnauthorizedProject(selectedProject);
                } else {
                    setError(message);
                }
            } finally {
                if (!cancelled) {
                    setLoadingMessages(false);
                }
            }
        };

        fetchMessages();

        return () => {
            cancelled = true;
        };
    }, [selectedProject]);

    // Receive new messages for the currently selected project only.
    useEffect(() => {
        const handleNewMessage = (message) => {
            const messageProject =
                typeof message.project === "object"
                    ? message.project?._id
                    : message.project;

            if (messageProject !== selectedProject) return;

            setMessages((previous) => {
                // Prevent duplicates if the same message arrives twice.
                if (
                    previous.some(
                        (item) => item._id === message._id
                    )
                ) {
                    return previous;
                }

                return [...previous, message];
            });
        };

        socket.on("new-message", handleNewMessage);

        return () => {
            socket.off("new-message", handleNewMessage);
        };
    }, [selectedProject]);

    // Scroll down when messages arrive.
    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

    // Send a message to the selected project room.
    const sendMessage = (event) => {
        event.preventDefault();

        const cleanText = text.trim();

        if (!selectedProject || !cleanText || sending) return;

        if (!socket.connected) {
            setError("Chat disconnected. Please try again.");
            return;
        }

        setSending(true);
        setError("");

        socket.emit(
            "send-message",
            {
                projectId: selectedProject,
                text: cleanText,
            },
            (result) => {
                setSending(false);

                if (!result?.success) {
                    const message =
                        result?.message || "Failed to send message.";

                    setError(message);

                    // If the backend rejects access, remove this chat.
                    if (
                        /not a member|no access|unauthorized|forbidden/i.test(
                            message
                        )
                    ) {
                        removeUnauthorizedProject(selectedProject);
                    }

                    return;
                }

                setText("");
            }
        );
    };

    const activeProject = projects.find(
        (project) => project._id === selectedProject
    );

    return (
        <div className="min-h-screen bg-[#0B1120] p-5 text-white sm:p-8">
            <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">

                {/* Authorized project chat list */}
                <aside className="flex min-h-[600px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#111A2E]">
                    <div className="border-b border-slate-800 p-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-400">
                            Collaboration
                        </p>

                        <h2 className="mt-2 text-xl font-semibold">
                            Project Chats
                        </h2>

                        <p className="mt-1 text-sm text-slate-400">
                            Connect with your team
                        </p>
                    </div>

                    <div className="flex-1 space-y-2 overflow-y-auto p-3">
                        {loadingProjects ? (
                            <p className="p-3 text-sm text-slate-400">
                                Loading your project chats...
                            </p>
                        ) : projects.length === 0 ? (
                            <p className="p-3 text-sm text-slate-400">
                                No project chats available. Join a project
                                team or create a project to get started.
                            </p>
                        ) : (
                            projects.map((project) => {
                                const active =
                                    selectedProject === project._id;

                                return (
                                    <button
                                        key={project._id}
                                        type="button"
                                        onClick={() => {
                                            setSelectedProject(project._id);
                                            setError("");
                                            setMessages([]);
                                        }}
                                        className={`w-full rounded-xl border p-4 text-left transition ${
                                            active
                                                ? "border-orange-500/40 bg-orange-500/10"
                                                : "border-transparent hover:border-slate-700 hover:bg-slate-800/60"
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                                                    active
                                                        ? "bg-orange-500/20 text-orange-400"
                                                        : "bg-slate-800 text-slate-300"
                                                }`}
                                            >
                                                {(project.title || "P")
                                                    .slice(0, 1)
                                                    .toUpperCase()}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p
                                                    className={`truncate text-sm font-semibold ${
                                                        active
                                                            ? "text-orange-400"
                                                            : "text-slate-100"
                                                    }`}
                                                >
                                                    {project.title}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    Open project conversation
                                                </p>
                                            </div>

                                            {active && (
                                                <span className="h-2 w-2 rounded-full bg-orange-400" />
                                            )}
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    <div className="border-t border-slate-800 px-5 py-4">
                        <p className="text-xs text-slate-500">
                            DevForge · Find. Build. Collaborate.
                        </p>
                    </div>
                </aside>

                {/* Chat window */}
                <section className="flex min-h-[600px] min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#111A2E]">
                    <header className="flex items-center gap-3 border-b border-slate-800 px-5 py-5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                className="h-5 w-5"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M8 10h8M8 14h5m-1 7-4-4H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4l-4 4Z"
                                />
                            </svg>
                        </div>

                        <div className="min-w-0 flex-1">
                            <h1 className="truncate text-lg font-semibold">
                                {activeProject?.title || "Messages"}
                            </h1>

                            <p className="mt-1 text-sm text-slate-400">
                                {selectedProject
                                    ? "Your project team conversation"
                                    : "Select an authorized project to start chatting"}
                            </p>
                        </div>

                        {selectedProject && activeProject && (
                            <span className="hidden items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-xs font-medium text-orange-400 sm:flex">
                                <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                                Team chat
                            </span>
                        )}
                    </header>

                    {error && (
                        <div
                            role="alert"
                            className="mx-5 mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                        >
                            {error}
                        </div>
                    )}

                    <div className="flex-1 space-y-5 overflow-y-auto bg-[#0D1526] p-5 sm:p-6">
                        {!selectedProject || !activeProject ? (
                            <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                                <h3 className="font-semibold text-slate-200">
                                    {projects.length === 0
                                        ? "No project chats available"
                                        : "Your team's conversation starts here"}
                                </h3>

                                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                                    {projects.length === 0
                                        ? "Project chats are available only to project owners and team members."
                                        : "Select a project to view messages and collaborate with your team."}
                                </p>
                            </div>
                        ) : loadingMessages ? (
                            <p className="py-10 text-center text-sm text-slate-400">
                                Loading messages...
                            </p>
                        ) : messages.length === 0 ? (
                            <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                                <h3 className="font-semibold text-slate-200">
                                    No messages yet
                                </h3>

                                <p className="mt-2 text-sm text-slate-400">
                                    Send the first message to your team.
                                </p>
                            </div>
                        ) : (
                            messages.map((message) => (
                                <div
                                    key={message._id}
                                    className="flex items-start gap-3"
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-xs font-semibold text-slate-300">
                                        {(message.sender?.name || "?")
                                            .slice(0, 1)
                                            .toUpperCase()}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                                            <span className="text-sm font-semibold text-slate-100">
                                                {message.sender?.name ||
                                                    "Unknown sender"}
                                            </span>

                                            <time className="text-xs text-slate-500">
                                                {message.createdAt
                                                    ? new Date(
                                                          message.createdAt
                                                      ).toLocaleString()
                                                    : ""}
                                            </time>
                                        </div>

                                        <div className="inline-block max-w-full rounded-xl rounded-tl-sm border border-slate-700/70 bg-[#172238] px-4 py-3">
                                            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-200">
                                                {message.text}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}

                        <div ref={bottomRef} />
                    </div>

                    <form
                        onSubmit={sendMessage}
                        className="border-t border-slate-800 bg-[#111A2E] p-4 sm:p-5"
                    >
                        <div className="flex items-end gap-3 rounded-xl border border-slate-700 bg-[#0B1120] p-2 transition focus-within:border-orange-500/60">
                            <textarea
                                value={text}
                                onChange={(event) =>
                                    setText(event.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (
                                        event.key === "Enter" &&
                                        !event.shiftKey
                                    ) {
                                        event.preventDefault();
                                        event.currentTarget.form?.requestSubmit();
                                    }
                                }}
                                placeholder={
                                    selectedProject && activeProject
                                        ? "Write a message..."
                                        : "Select an authorized project first"
                                }
                                maxLength={2000}
                                rows={1}
                                disabled={
                                    !selectedProject ||
                                    !activeProject ||
                                    sending
                                }
                                className="max-h-32 min-h-10 min-w-0 flex-1 resize-y bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
                            />

                            <button
                                type="submit"
                                disabled={
                                    !selectedProject ||
                                    !activeProject ||
                                    !text.trim() ||
                                    sending
                                }
                                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-[#0B1120] transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {sending ? "Sending..." : "Send"}
                            </button>
                        </div>

                        <p className="mt-2 px-1 text-xs text-slate-500">
                            Press Enter to send · Shift + Enter for a new line
                        </p>
                    </form>
                </section>
            </div>
        </div>
    );
};

export default Messages;
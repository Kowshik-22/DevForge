import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

const Home = () => {
    return (
        <div className="min-h-screen bg-[#0B1120] text-slate-100">

            <Navbar />

            <main className="mx-auto max-w-6xl px-6">

                {/* Hero */}
                <section className="relative flex min-h-[calc(100vh-64px)] flex-col items-center justify-center text-center">

                    {/* Subtle glow */}
                    <div className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/5 blur-3xl"></div>

                    {/* Label */}
                    <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-1.5">

                        <span className="h-1.5 w-1.5 rounded-full bg-orange-400"></span>

                        <span className="text-sm font-medium text-orange-300">
                            Built for developers
                        </span>

                    </div>

                    {/* Heading */}
                    <h1 className="max-w-4xl text-5xl font-semibold leading-tight tracking-tight text-white sm:text-6xl md:text-7xl">

                        Find.
                        <br className="sm:hidden" />

                        <span className="text-orange-500">
                            {" "}Build.
                        </span>

                        <br />

                        Collaborate.

                    </h1>

                    {/* Description */}
                    <p className="mt-7 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
                        Discover meaningful projects, find teammates with
                        the right skills, and build something great together.
                    </p>

                    {/* Buttons */}
                    <div className="mt-9 flex flex-col gap-3 sm:flex-row">

                        <Link
                            to="/projects"
                            className="rounded-lg bg-orange-500 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-orange-500/10 transition hover:bg-orange-400"
                        >
                            Explore Projects
                        </Link>

                        <Link
                            to="/register"
                            className="rounded-lg border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
                        >
                            Start Building
                        </Link>

                    </div>

                    {/* Product outline */}
                    <div className="mt-20 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] shadow-2xl shadow-black/20 sm:grid-cols-3">

                        {/* Discover */}
                        <div className="px-6 py-7 sm:border-r sm:border-slate-800">

                            <div className="mb-5 flex justify-center">

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10">
                                    <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                                </div>

                            </div>

                            <h3 className="text-sm font-semibold text-slate-100">
                                Discover
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                Find projects that match your interests,
                                skills, and goals.
                            </p>

                        </div>

                        {/* Connect */}
                        <div className="border-t border-slate-800 px-6 py-7 sm:border-r sm:border-t-0">

                            <div className="mb-5 flex justify-center">

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10">
                                    <span className="h-2 w-2 rounded-full bg-orange-400"></span>
                                </div>

                            </div>

                            <h3 className="text-sm font-semibold text-slate-100">
                                Connect
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                Find teammates who bring the skills
                                your project needs.
                            </p>

                        </div>

                        {/* Build */}
                        <div className="border-t border-slate-800 px-6 py-7 sm:border-t-0">

                            <div className="mb-5 flex justify-center">

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10">
                                    <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                                </div>

                            </div>

                            <h3 className="text-sm font-semibold text-slate-100">
                                Build
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                Collaborate, manage tasks, and turn
                                ideas into real products.
                            </p>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
};

export default Home;
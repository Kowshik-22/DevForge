import { Link } from "react-router-dom";
const ProjectCard = ({ project }) => {

    return (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 transition hover:border-slate-700">

            {/* Title */}
            <h2 className="text-xl font-semibold text-white">
                {project.title}
            </h2>

            {/* Description */}
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                {project.description}
            </p>

            {/* Category */}
            <div className="mt-5">

                <span className="rounded-md bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-400">
                    {project.category}
                </span>

            </div>

            {/* Skills */}
            <div className="mt-5 flex flex-wrap gap-2">

                {project.requiredSkills.map(
                    (skill, index) => (
                        <span
                            key={index}
                            className="rounded-md border border-slate-700 bg-[#0B1120] px-2.5 py-1 text-xs text-slate-300"
                        >
                            {skill}
                        </span>
                    )
                )}

            </div>

            {/* Bottom information */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-5">

                {/* Owner */}
                <div>

                    <p className="text-xs text-slate-500">
                        Owner
                    </p>

                    <p className="mt-1 text-sm text-slate-300">
                        {project.owner?.name || "Unknown"}
                    </p>

                </div>

                {/* Team */}
                <div className="text-right">

                    <p className="text-xs text-slate-500">
                        Team
                    </p>

                    <p className="mt-1 text-sm text-slate-300">
                        {project.members?.length || 0}
                        {" / "}
                        {project.teamSize}
                    </p>

                </div>

            </div>

            <div className="mt-5 border-t border-slate-800 pt-5">

    <Link
        to={`/projects/${project._id}`}
        className="text-sm font-medium text-orange-500 transition hover:text-orange-400"
    >
        View Project →
    </Link>

</div>

        </div>
    );
};

export default ProjectCard;
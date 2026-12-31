import SkillCard from "#/components/SkillCard";
import { dummySkills } from "#/lib/dummy-skills";
import { usePostHog } from "@posthog/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Terminal } from "lucide-react";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	const posthog = usePostHog();

	const captureCta = (
		event: "browse_registry_clicked" | "publish_skill_clicked",
	) => {
		if (!import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()) return;
		posthog.capture(event);
	};

	return (
		<div id="home">
			<section className="hero">
				<div className="copy">
					<h1>
						The Registry for <br />
						<span className="text-gradient">Agentic Intelligence</span>
					</h1>
					<p>
						A high performance registry for procedural agent skills. Discover,
						publish, and operate reusable agent capabilities from a route-driven
						workspace
					</p>
				</div>

				<div className="actions">
					<Link
						to="/skills"
						className="btn-primary"
						onClick={() => captureCta("browse_registry_clicked")}
					>
						<Terminal size={18} />
						<span>Browse Registry</span>
					</Link>
					<Link
						to="/skills/new"
						className="btn-secondary"
						onClick={() => captureCta("publish_skill_clicked")}
					>
						Publish Skill
					</Link>
				</div>
			</section>

			<section className="latest">
				<div className="space-y-2">
					<h2>
						Recently Created <span className="text-gradient">Skills</span>
					</h2>
					<p>
						{" "}
						Latest skills loaded from a database in descending creation order.
					</p>
				</div>

				<div>
					{dummySkills.length > 0 ? (
						<div className="skills-grid">
							{dummySkills.map((skill) => (
								<SkillCard key={skill.id} {...skill} />
							))}
						</div>
					) : (
						<p>No skills have been created yet.</p>
					)}
				</div>
			</section>
		</div>
	);
}

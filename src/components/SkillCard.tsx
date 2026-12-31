import { usePostHog } from "@posthog/react";
import { Link } from "@tanstack/react-router";
import {
  ArrowBigUp,
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  MessageSquare,
} from "lucide-react";
import { useState } from "react";

const SkillCard = ({
  authorEmail,
  category,
  createdAt,
  description,
  id,
  installCommand,
  tags,
  title,
}: SkillRecord) => {
  const [copied, setCopied] = useState(false);
  const posthog = usePostHog();

  const captureSkillOpened = (source: "overlay" | "title" | "open_link") => {
    if (!import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()) return;
    posthog.capture("skill_opened", { skill_id: id, category, source });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(installCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
      if (import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()) {
        posthog.capture("install_command_copied", { skill_id: id, category });
        posthog.logger.info("Install command copied to clipboard", {
          skill_id: id,
          category,
        });
      }
    } catch (error) {
      console.error("Failed to copy install command", error);
      setCopied(false);
      if (import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()) {
        posthog.captureException(error, { skill_id: id });
        posthog.logger.error("Install command clipboard write failed", {
          skill_id: id,
          category,
          error_name: error instanceof Error ? error.name : "unknown",
        });
      }
    }
  };

  return (
    <article className="skill-card">
      <Link
        to="/skills"
        tabIndex={-1}
        aria-label={`Open ${title}`}
        className="overlay"
        onClick={() => captureSkillOpened("overlay")}
      />

      <div className="chrome">
        <div className="chrome-bar">
          <div className="lights">
            <div className="light red" />
            <div className="light amber" />
            <div className="light green" />
          </div>
          <div className="hosts">registry.sh</div>
        </div>
      </div>

      <div className="body">
        <div className="meta">
          <div className="author">
            <img src="/logo512.png" alt="author avatar" className="avatar" />
            <div className="author-copy">
              <p>Godfred</p>
              <p>
                {createdAt
                  ? new Date(createdAt as string).toLocaleDateString("en-US", {
                      timeZone: "UTC",
                    })
                  : "Unknown Date"}
              </p>
            </div>
          </div>

          <p className="category">{category}</p>
        </div>

        <div className="summary">
          <Link
            to="/skills"
            className="title-link"
            onClick={() => captureSkillOpened("title")}
          >
            <h3>{title}</h3>
          </Link>

          <p>{description}</p>
        </div>

        <div className="command">
          <div className="command-copy">
            <span>{">_"}</span>
            <p>{installCommand}</p>
          </div>
          <button
            type="button"
            className="copy"
            aria-label={copied ? "Command copied" : "Copy install command"}
            onClick={handleCopy}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>

        <div className="footer">
          <div className="stats">
            <button type="button" className="upvote" disabled>
              <ArrowBigUp size={16} fill="currentColor" />
              <span>{tags.length}</span>
            </button>

            <div className="comments">
              <MessageSquare size={14} />
              <span>{authorEmail ? 1 : 0}</span>
            </div>

            <div className="actions">
              <Link
                to="/skills"
                className="open"
                title={`Open ${title}`}
                onClick={() => captureSkillOpened("open_link")}
              >
                <span>Open</span>
                <ArrowUpRight size={14} />
              </Link>

              <button
                type="button"
                className="save"
                aria-label="Saved state"
                disabled
              >
                <Bookmark size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default SkillCard;

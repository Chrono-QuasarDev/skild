import { Show, UserButton } from "@clerk/tanstack-react-start";
import { usePostHog } from "@posthog/react";
import { Link } from "@tanstack/react-router";
import { LogIn } from "lucide-react";

const Navbar = () => {
  const posthog = usePostHog();

  const handleSignInClick = () => {
    if (!import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()) return;
    posthog.capture("sign_in_clicked");
  };

  return (
    <nav className="navbar">
      <div className="brand">
        <div className="mark">
          <div className="glyph" />
        </div>
        <Link to="/">
          <span>Skild</span>
        </Link>
      </div>

      <div className="actions">
        <Show when="signed-in">
          <UserButton />
        </Show>

        <Show when="signed-out">
          <Link
            to="/sign-in/$"
            className="btn-primary"
            onClick={handleSignInClick}
          >
            <LogIn size={18} />
            Sign in
          </Link>
        </Show>
      </div>
    </nav>
  );
};

export default Navbar;

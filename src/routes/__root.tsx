import { ClerkProvider, useUser } from "@clerk/tanstack-react-start";
import { PostHogProvider, usePostHog } from "@posthog/react";
import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { useEffect } from "react";
import CrossHair from "#/components/Crosshair";
import Navbar from "#/components/Navbar";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import appCss from "../styles.css?url";

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Skild - The Registry for Agentic Intelligence",
      },
      {
        name: "description",
        content:
          "Discover, publish, and operate reusable agent capabilities from a route-driven workspace.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
});

const posthogToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const posthogHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST?.trim();

if (typeof window !== "undefined" && import.meta.env.DEV) {
  const missing = !posthogToken
    ? "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN"
    : !posthogHost
      ? "VITE_PUBLIC_POSTHOG_HOST"
      : null;
  if (missing) {
    console.error(
      `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
    );
  }
}

// Keeps PostHog's identity in step with Clerk, whose hosted components own
// sign-in, sign-up and sign-out.
function PostHogIdentity() {
  const posthog = usePostHog();
  const { isLoaded, user } = useUser();

  useEffect(() => {
    if (!isLoaded) return;

    // Set by identify() and cleared by reset(), and persisted across reloads
    const identifiedId = posthog.get_property("$user_id");
    // Signed out, or switched straight to another account
    if (identifiedId && identifiedId !== user?.id) posthog.reset();

    if (user) {
      posthog.identify(user.id, {
        email: user.primaryEmailAddress?.emailAddress,
        name: user.fullName,
      });
    }
  }, [posthog, isLoaded, user]);

  return null;
}

function PostHog({ children }: { children: React.ReactNode }) {
  if (!posthogToken || !posthogHost) return children;

  return (
    <>
      <PostHogProvider
        apiKey={posthogToken}
        options={{
          api_host: "/ingest",
          ui_host: posthogHost.replace(".i.posthog.com", ".posthog.com"),
          defaults: "2026-08-30",
          capture_exceptions: true,
          // Identifies this app's posthog.logger records in PostHog Logs
          logs: {
            serviceName: "skild-web",
            environment: import.meta.env.MODE,
          },
          // Links server-side events to the browser's person and session
          tracing_headers:
            typeof window !== "undefined" ? [window.location.hostname] : [],
        }}
      >
        {children}
      </PostHogProvider>
      {/* After the provider so its init effect has run before identify() */}
      <PostHogIdentity />
    </>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="wrap-anywhere">
        <ClerkProvider>
          <PostHog>
            <div id="root-layout">
              <header>
                <div className="frame">
                  <Navbar />
                  <CrossHair />
                  <CrossHair />
                </div>
              </header>

              <main>
                <div className="frame">{children}</div>
              </main>
            </div>
            <TanStackDevtools
              config={{
                position: "bottom-right",
              }}
              plugins={[
                {
                  name: "Tanstack Router",
                  render: <TanStackRouterDevtoolsPanel />,
                },
                TanStackQueryDevtools,
              ]}
            />
          </PostHog>
        </ClerkProvider>
        <Scripts />
      </body>
    </html>
  );
}

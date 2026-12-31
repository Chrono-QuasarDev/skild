import { isNotFound } from "@tanstack/react-router";
import { StartClient } from "@tanstack/react-start/client";
import posthog from "posthog-js";
import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";

startTransition(() => {
	hydrateRoot(
		document,
		<StrictMode>
			<StartClient />
		</StrictMode>,
		{
			// Errors caught by an error boundary (including the router's) never
			// reach window.onerror, so PostHog's autocapture can't see them.
			onCaughtError: (error, errorInfo) => {
				console.error(error, errorInfo.componentStack);
				if (
					!isNotFound(error) &&
					import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
				) {
					posthog.captureException(error);
				}
			},
		},
	);
});

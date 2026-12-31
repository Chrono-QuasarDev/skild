import { env, waitUntil } from "cloudflare:workers";
import { PostHog } from "posthog-node";

let hasWarnedMissingConfig = false;

function warnMissing(name: string) {
	if (import.meta.env.DEV && !hasWarnedMissingConfig) {
		hasWarnedMissingConfig = true;
		console.warn(
			`${name} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${name} is configured`,
		);
	}
}

// Create one client per request: Workers can't safely share a client between
// requests. `waitUntil` keeps the Worker alive until events are sent, so no
// flush is needed after `capture()`.
export function createPostHogClient(): PostHog | null {
	const token = env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
	const host = env.VITE_PUBLIC_POSTHOG_HOST?.trim();

	if (!token) {
		warnMissing("VITE_PUBLIC_POSTHOG_PROJECT_TOKEN");
		return null;
	}
	if (!host) {
		warnMissing("VITE_PUBLIC_POSTHOG_HOST");
		return null;
	}

	return new PostHog(token, {
		host,
		flushAt: 1,
		flushInterval: 0,
		requestTimeout: 2000,
		fetchRetryCount: 0,
		enableExceptionAutocapture: true,
		waitUntil,
	});
}

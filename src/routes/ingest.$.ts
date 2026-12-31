import { createFileRoute } from "@tanstack/react-router";

// Reverse proxy so ad blockers don't drop events sent to PostHog's domain.
async function proxyToPostHog({ request }: { request: Request }) {
	const host =
		process.env.VITE_PUBLIC_POSTHOG_HOST ||
		import.meta.env.VITE_PUBLIC_POSTHOG_HOST;
	if (!host) {
		return new Response(null, { status: 404 });
	}

	// Follows the region in VITE_PUBLIC_POSTHOG_HOST (US or EU)
	const apiHost = new URL(host).hostname;
	const assetHost = apiHost.replace(".i.posthog.com", "-assets.i.posthog.com");

	const url = new URL(request.url);
	const pathname = url.pathname.replace(/^\/ingest/, "");
	const hostname =
		pathname.startsWith("/static/") || pathname.startsWith("/array/")
			? assetHost
			: apiHost;

	url.protocol = "https:";
	url.hostname = hostname;
	url.port = "443";
	url.pathname = pathname;

	const headers = new Headers(request.headers);
	headers.set("host", hostname);
	// Remove cookies before forwarding to PostHog
	headers.delete("cookie");
	// Forward PostHog keys, which the SDKs need. Strip any other credentials.
	if (!/^Bearer ph[csx]_/.test(headers.get("authorization") ?? "")) {
		headers.delete("authorization");
	}
	headers.set("accept-encoding", "");

	return fetch(url, {
		method: request.method,
		headers,
		body: request.body,
		// @ts-expect-error - duplex is required for streaming request bodies
		duplex: "half",
	});
}

export const Route = createFileRoute("/ingest/$")({
	server: {
		handlers: {
			GET: proxyToPostHog,
			POST: proxyToPostHog,
		},
	},
});

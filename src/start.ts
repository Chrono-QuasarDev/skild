import { clerkMiddleware } from "@clerk/tanstack-react-start/server";
import { isNotFound } from "@tanstack/react-router";
import {
	createCsrfMiddleware,
	createMiddleware,
	createStart,
} from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createPostHogClient } from "#/utils/posthog-server";

const csrfMiddleware = createCsrfMiddleware({
	filter: (ctx) => ctx.handlerType === "serverFn",
});

// Reports an uncaught server error to PostHog. Never throws.
async function reportServerError(error: unknown, request: Request) {
	// Redirects, thrown responses, not-founds and aborts aren't failures
	if (error instanceof Response || isNotFound(error) || request.signal.aborted)
		return;

	try {
		// Browser-supplied ids: analytics context only, never authentication
		const header = (name: string) =>
			request.headers.get(name)?.trim().slice(0, 1000) || undefined;
		const sessionId = header("x-posthog-session-id");

		await createPostHogClient()?.captureExceptionImmediate(error, {
			distinctId: header("x-posthog-distinct-id"),
			properties: sessionId ? { $session_id: sessionId } : {},
		});
	} catch {
		// Reporting must not replace the original error
	}
}

// Server routes and SSR
const requestErrorMiddleware = createMiddleware().server(
	async ({ request, next }) => {
		try {
			return await next();
		} catch (error) {
			await reportServerError(error, request);
			throw error;
		}
	},
);

// Server functions: Start turns their errors into responses before request
// middleware can see them
const functionErrorMiddleware = createMiddleware({ type: "function" }).server(
	async ({ next }) => {
		try {
			return await next();
		} catch (error) {
			await reportServerError(error, getRequest());
			throw error;
		}
	},
);

export const startInstance = createStart(() => {
	return {
		requestMiddleware: [
			requestErrorMiddleware,
			csrfMiddleware,
			clerkMiddleware(),
		],
		functionMiddleware: [functionErrorMiddleware],
	};
});

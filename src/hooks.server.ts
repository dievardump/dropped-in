import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	response.headers.set('X-Content-Type-Options', 'nosniff');
	// YouTube refuses to play when it receives no referrer at all.
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	return response;
};

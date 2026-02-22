import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);

	// Allow embedding on external websites
	response.headers.set('X-Frame-Options', 'ALLOWALL');

	// Allow embedding in Content-Security-Policy
	const csp = response.headers.get('Content-Security-Policy');
	if (csp) {
		// Update existing CSP to allow frame-ancestors
		response.headers.set(
			'Content-Security-Policy',
			csp.replace(/frame-ancestors[^;]*;?/, 'frame-ancestors *;')
		);
	} else {
		response.headers.set('Content-Security-Policy', 'frame-ancestors *;');
	}

	return response;
};

import { redirect } from '@sveltejs/kit';
import { auth, clearSessionCookies } from '#lib/server/auth.ts';
import type { Actions, PageServerLoad } from './$types';

// Sign-out is POST-only; a direct GET just goes back to the login page.
export const load: PageServerLoad = () => redirect(303, '/login');

export const actions = {
	default: async (event) => {
		try {
			await auth(event).signOut();
		} catch {
			// clear the local cookies even if the upstream call fails
		}

		clearSessionCookies(event.cookies);

		redirect(303, '/login');
	}
} satisfies Actions;

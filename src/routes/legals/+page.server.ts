import { LEGAL_CITY, LEGAL_EMAIL, LEGAL_NAME, LEGAL_STREET } from '$app/env/private';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	owner: { name: LEGAL_NAME, street: LEGAL_STREET, city: LEGAL_CITY, email: LEGAL_EMAIL }
});

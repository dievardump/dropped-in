import { LEGAL_EMAIL } from '$app/env/private';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({ email: LEGAL_EMAIL });

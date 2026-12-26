import { DEFAULT_FILTERS } from '#lib/search-params.ts';
import { archive } from '#lib/server/archive.ts';
import type { LayoutServerLoad } from './$types';

/** The list is part of the first HTML response, then grows through /api/search. */
export const load: LayoutServerLoad = async () => ({
	firstPage: await archive.search({ page: 1, ...DEFAULT_FILTERS })
});

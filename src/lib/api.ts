import { toSearchParams } from './search-params.ts';
import type { FetchPage } from './track-list.svelte.ts';
import type { SearchPage } from './types.ts';

export const fetchSearchPage: FetchPage = async (page, filters) => {
	const response = await fetch(`/api/search?${toSearchParams(page, filters)}`);
	if (!response.ok) throw new Error(`Request failed with status code ${response.status}`);
	const body = (await response.json()) as { success: true; data: SearchPage };
	return body.data;
};

import { toSearchParams } from './search-params.ts';
import type { FetchPage } from './track-list.svelte.ts';
import type { FullTrack, SearchPage } from './types.ts';

async function get<Data>(url: string): Promise<Data> {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`Request failed with status code ${response.status}`);
	const body = (await response.json()) as { success: true; data: Data };
	return body.data;
}

export const fetchSearchPage: FetchPage = (page, filters) =>
	get<SearchPage>(`/api/search?${toSearchParams(page, filters)}`);

export const fetchTrack = (id: number): Promise<FullTrack> =>
	get<FullTrack>(`/api/track?track_id=${id}`);

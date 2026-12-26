import { error } from '@sveltejs/kit';
import { parseTrackId } from '#lib/search-params.ts';
import { archive } from '#lib/server/archive.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const id = parseTrackId(params.track_id);
	const track = id === null ? null : await archive.track(id);
	if (!track) error(404, 'Unknown track');
	return { track };
};

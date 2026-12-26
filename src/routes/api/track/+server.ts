import { parseTrackId } from '#lib/search-params.ts';
import { archive } from '#lib/server/archive.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const id = parseTrackId(url.searchParams.get('track_id'));
	const track = id === null ? null : await archive.track(id);
	if (!track) return Response.json({ success: false, data: 'Unknown track id' }, { status: 404 });
	return Response.json({ success: true, data: track });
};

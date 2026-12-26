import { parseSearchParams } from '#lib/search-params.ts';
import { archive } from '#lib/server/archive.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const parsed = parseSearchParams(url.searchParams);
	if (!parsed.success) {
		return Response.json(
			{ success: false, data: `Invalid parameters: ${parsed.invalid.join(', ')}` },
			{ status: 400 }
		);
	}
	return Response.json({ success: true, data: await archive.search(parsed.query) });
};

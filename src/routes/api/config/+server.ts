import { getConfig } from '#lib/server/archive.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () =>
	Response.json({ success: true, data: await getConfig() });

import { getConfig } from '#lib/server/archive.ts';
import type { SiteConfig } from '#lib/types.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (): Promise<{ config: SiteConfig }> => {
	const { pages, posts, stats } = await getConfig();
	return {
		config: {
			pages,
			tracksCount: stats.tracks_count,
			firstPostedAt: posts.first?.created_at ?? '',
			lastPostedAt: posts.last?.created_at ?? ''
		}
	};
};

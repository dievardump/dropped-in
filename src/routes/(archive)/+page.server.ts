import { archive } from '#lib/server/archive.ts';
import type { PageServerLoad } from './$types';

/** The first track of the unfiltered list, with its posts: home shows it as selected. */
export const load: PageServerLoad = async ({ parent }) => {
	const { firstPage } = await parent();
	const first = firstPage.data[0];
	return { firstTrack: first ? await archive.track(first.id) : null };
};

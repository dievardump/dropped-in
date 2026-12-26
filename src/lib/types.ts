/** Dates are the raw database strings, `YYYY-MM-DD HH:MM:SS`. */
export interface Track {
	id: number;
	created_at: string | null;
	updated_at: string | null;
	link: string | null;
	title: string | null;
	provider: 'YouTube' | 'SoundCloud' | 'DailyMotion' | null;
	provider_object_id: string | null;
	thumbnail_url: string | null;
	count: number | null;
	last_posted: string | null;
}

export interface Post {
	id: number;
	created_at: string;
	updated_at: string | null;
	/** Null when the address would reveal who posted. */
	facebook_url: string | null;
	name: string | null;
	message: string | null;
	fulltext: string | null;
	fb_page_id: number;
	track_id: number;
}

export interface FullTrack extends Track {
	posts: Post[];
	full: true;
}

export interface FacebookPage {
	id: number;
	facebook_id: string;
	name: string;
	slug: string;
}

export interface ArchiveConfig {
	pages: Record<string, FacebookPage>;
	posts: { first: Post | null; last: Post | null };
	stats: { posts_count: number; tracks_count: number };
}

/** What the pages need from {@link ArchiveConfig}. */
export interface SiteConfig {
	pages: Record<string, FacebookPage>;
	tracksCount: number;
	firstPostedAt: string;
	lastPostedAt: string;
}

export interface SearchPage {
	total: number;
	perPage: number;
	lastPage: number;
	page: number;
	data: Track[];
}

export interface Filters {
	facebook_page: string;
	search_text: string;
	date_after: string;
	date_before: string;
	order: 'date' | 'count';
	order_type: 'asc' | 'desc';
}

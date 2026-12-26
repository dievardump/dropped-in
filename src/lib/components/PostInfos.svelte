<script lang="ts">
	import { formatPostDate } from '#lib/format.ts';
	import type { FacebookPage, Post } from '#lib/types.ts';

	interface Props {
		post: Post;
		index: number;
		pages: Record<string, FacebookPage>;
	}

	let { post, index, pages }: Props = $props();

	const page = $derived(pages[post.fb_page_id]);
</script>

{index + 1} -
<a href="http://facebook.com/{post.facebook_id}" target="_blank" rel="noopener">
	{formatPostDate(post.created_at)}
</a>
{#if page}
	on page
	<a href="http://facebook.com/{page.facebook_id}" target="_blank" rel="noopener">{page.name}</a>
{/if}
<pre>{post.message}</pre>

<style>
	a,
	pre {
		font-size: 0.9em;
		line-height: 1.2em;
	}

	pre {
		border-left: 2px solid var(--green);
		font-style: italic;
		padding-left: 10px;
		white-space: pre-wrap;
		overflow-wrap: break-word;
	}
</style>

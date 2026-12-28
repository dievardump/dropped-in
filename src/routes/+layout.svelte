<script lang="ts">
	import { onMount } from 'svelte';
	import '../app.css';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { fetchSearchPage } from '#lib/api.ts';
	import { autoplayWanted } from '#lib/autoplay.ts';
	import Menu from '#lib/components/Menu.svelte';
	import { setTrackList, setUi } from '#lib/context.ts';
	import { TrackList } from '#lib/track-list.svelte.ts';
	import { Ui } from '#lib/ui.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const ui = new Ui();
	setUi(ui);
	setTrackList(new TrackList(fetchSearchPage));

	const hasList = $derived(page.route.id?.startsWith('/(archive)') ?? false);

	// Not before: the server cannot know, and both must render the same page.
	onMount(() => {
		ui.autoplay = autoplayWanted();
	});

	// Moves the focus to the title of the new page. Not after `goto`, which only starts the next track:
	// nobody asked for it, so the focus stays where it is.
	afterNavigate(({ type, from, to }) => {
		if (type === 'enter' || type === 'goto' || from?.url.pathname === to?.url.pathname) return;
		const title = document.querySelector<HTMLElement>('main h1');
		if (!title) return;
		title.tabIndex = -1;
		title.focus();
	});
</script>

<!-- Each page sets its own title: screen readers read it after a navigation -->
<svelte:head>
	<meta
		name="description"
		content="drOpped-iN - Listing of Klubnacht's tracks identified by user and posted on facbeook."
	/>

	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content="drOpped-iN - Klubnacht's track list" />
	<meta
		name="twitter:description"
		content="drOpped-iN - Listing of Klubnacht's tracks identified by user and posted on facbeook."
	/>
	<meta name="twitter:creator" content="@dievardump" />
	<meta name="twitter:image" content="https://dropped-in.dievardump.com/site-image.jpg" />

	<meta property="og:title" content="drOpped-iN - Klubnacht's track list" />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://dropped-in.dievardump.com" />
	<meta property="og:image" content="https://dropped-in.dievardump.com/site-image.jpg" />
	<meta
		property="og:description"
		content="drOpped-iN - Listing of Klubnacht's tracks identified by user and posted on facbeook."
	/>
	<meta property="og:site_name" content="drOpped-iN" />
</svelte:head>

<nav class="skip-links" aria-label="Skip links">
	<a href="#content">Skip to content</a>
	{#if hasList}
		<a href="#tracks">Skip to the list of tracks</a>
	{/if}
</nav>
<header>
	<a class="site-title sitename" href={resolve('/(archive)')}>drOpped-iN</a>
	<Menu />
</header>
<main id="content" tabindex="-1">
	{@render children()}
</main>

<style>
	.skip-links a {
		position: absolute;
		top: 4px;
		left: 4px;
		z-index: 10;
		display: flex;
		align-items: center;
		min-height: 44px;
		padding: 0 16px;
		border-radius: 999px;
		background-color: var(--white);
		color: var(--gray);
		outline-color: var(--gray);
		outline-offset: -4px;
	}

	.skip-links a:not(:focus) {
		transform: translateY(-200%);
	}

	.site-title {
		color: var(--white);
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 12px;
		font-size: 1.8rem;
		font-weight: 700;
		line-height: 1.2;
		text-decoration: none;
	}

	header {
		padding: 8px 48px;
		border-bottom: 1px solid var(--gamma);
		text-align: center;
		flex: 0 0 auto;
		position: relative;
	}

	main {
		display: flex;
		flex-direction: row;
		width: 100vw;
		min-width: 320px;
		flex: 1 0 0;
		align-items: stretch;
		overflow: hidden;
	}

	main:focus-visible {
		outline-offset: -2px;
	}

	@media (max-width: 840px) {
		.site-title {
			font-size: 1.4rem;
		}

		header {
			padding-block: 0;
		}

		main {
			flex-direction: column;
			overflow: auto;
		}
	}
</style>
